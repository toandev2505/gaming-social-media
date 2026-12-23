"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError, getJson } from "@/core/api/http-client";
import { getStoredSession } from "@/modules/auth/models/auth.session";
import { creatorApplicationService } from "../models/creator-application.service";
import { CreatorApplicationResponse } from "../models/creator-application.types";

const HANDLE_REGEX = /^@[a-zA-Z0-9._]{3,30}$/;

interface ProfileMeResponse {
  accountId?: number;
  avatarUrl?: string | null;
  bio?: string | null;
  displayName?: string | null;
  socialLinks?: string | null;
  username?: string | null;
}

export function normalizeDesiredHandle(raw: string): string {
  const cleaned = raw.trim().replace(/^@+/, "");
  return cleaned ? `@${cleaned}` : "";
}

function sanitizeHandleCandidate(raw?: string | null): string {
  if (!raw) return "";
  const cleaned = raw
    .trim()
    .replace(/^@+/, "")
    .replace(/[^a-zA-Z0-9._]/g, "_")
    .slice(0, 30);
  return cleaned.length >= 3 ? cleaned : "";
}

export function useApplyCreatorViewModel() {
  const [latestApplication, setLatestApplication] =
    useState<CreatorApplicationResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  // Các trường bám sát Entity & SubmitCreatorApplicationRequest
  const [desiredChannelName, setDesiredChannelName] = useState("");
  const [desiredHandle, setDesiredHandle] = useState("");
  const [channelDescription, setChannelDescription] = useState("");
  const [portfolioLinks, setPortfolioLinks] = useState("");
  const [fullName, setFullName] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const fillFormFromApplication = useCallback(
    (app: CreatorApplicationResponse) => {
      setDesiredChannelName(app.desiredChannelName || "");
      setDesiredHandle((app.desiredHandle || "").replace(/^@+/, ""));
      setChannelDescription(app.channelDescription || "");
      setPortfolioLinks(app.portfolioLinks || "");
      setFullName(app.fullName || "");
      setAgreedToTerms(Boolean(app.agreedToTerms));
    },
    []
  );

  const prefillFromProfileAndSession = useCallback(async () => {
    const session = getStoredSession();
    const sessionUser = session.user as {
      displayName?: string;
      username?: string;
    } | null;

    let profile: ProfileMeResponse | null = null;
    try {
      profile = await getJson<ProfileMeResponse>("/api/v1/profiles/me");
    } catch {
      // Bỏ qua lỗi phụ khi prefill để không chặn form đăng ký
    }

    const resolvedName =
      profile?.displayName?.trim() || sessionUser?.displayName?.trim() || "";
    const resolvedHandle = sanitizeHandleCandidate(
      profile?.username || sessionUser?.username
    );
    const resolvedBio = profile?.bio?.trim() || "";
    const resolvedLinks = profile?.socialLinks?.trim() || "";

    if (resolvedName) {
      setFullName((prev) => prev || resolvedName);
      setDesiredChannelName((prev) => prev || resolvedName);
    }
    if (resolvedHandle) {
      setDesiredHandle((prev) => prev || resolvedHandle);
    }
    if (resolvedBio) {
      setChannelDescription((prev) => prev || resolvedBio);
    }
    if (resolvedLinks) {
      setPortfolioLinks((prev) => prev || resolvedLinks);
    }
  }, []);

  const loadMyApplication = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMessage(null);
      const data = await creatorApplicationService.getMyApplication();

      if (!data) {
        setLatestApplication(null);
        await prefillFromProfileAndSession();
        return;
      }

      setLatestApplication(data);
      fillFormFromApplication(data);
    } catch (err) {
      if (
        err instanceof ApiError &&
        (err.status === 404 || err.status === 204)
      ) {
        setLatestApplication(null);
        await prefillFromProfileAndSession();
      } else if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Không thể tải trạng thái đơn đăng ký Creator.");
      }
    } finally {
      setLoading(false);
    }
  }, [fillFormFromApplication, prefillFromProfileAndSession]);

  useEffect(() => {
    void loadMyApplication();
  }, [loadMyApplication]);

  const formattedHandle = normalizeDesiredHandle(desiredHandle);
  const isHandleValid = HANDLE_REGEX.test(formattedHandle);

  const canSubmit =
    !latestApplication ||
    latestApplication.status === "REJECTED" ||
    latestApplication.status === "CANCELLED";

  const handleSubmit = async () => {
    setErrorMessage(null);
    setFeedbackMessage(null);

    if (!canSubmit) {
      setErrorMessage("Bạn đang có đơn chờ duyệt hoặc đã được phê duyệt.");
      return;
    }

    const trimmedChannelName = desiredChannelName.trim();
    if (!trimmedChannelName) {
      setErrorMessage("Tên kênh dự kiến không được để trống.");
      return;
    }
    if (trimmedChannelName.length > 120) {
      setErrorMessage("Tên kênh dự kiến tối đa 120 ký tự.");
      return;
    }

    if (!formattedHandle || !isHandleValid) {
      setErrorMessage(
        "Handle phải bắt đầu bằng @ và dài 3–30 ký tự (chữ, số, dấu chấm hoặc gạch dưới)."
      );
      return;
    }

    const trimmedDesc = channelDescription.trim();
    if (trimmedDesc.length > 1000) {
      setErrorMessage("Mô tả kênh tối đa 1000 ký tự.");
      return;
    }

    const resolvedFullName = fullName.trim() || trimmedChannelName;
    if (resolvedFullName.length > 120) {
      setErrorMessage("Họ tên tối đa 120 ký tự.");
      return;
    }

    if (!agreedToTerms) {
      setErrorMessage("Bạn cần đồng ý với điều khoản dành cho Creator.");
      return;
    }

    try {
      setSubmitting(true);
      const created = await creatorApplicationService.submitApplication({
        desiredChannelName: trimmedChannelName,
        desiredHandle: formattedHandle,
        channelDescription: trimmedDesc || undefined,
        portfolioLinks: portfolioLinks.trim() || undefined,
        fullName: resolvedFullName,
        agreedToTerms: true,
      });

      setLatestApplication(created);
      setFeedbackMessage(
        "Đã gửi đơn đăng ký Creator thành công. Vui lòng chờ Admin xét duyệt."
      );
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Gửi đơn đăng ký thất bại. Vui lòng thử lại.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return {
    latestApplication,
    loading,
    submitting,
    errorMessage,
    feedbackMessage,
    canSubmit,
    desiredChannelName,
    setDesiredChannelName,
    desiredHandle,
    setDesiredHandle,
    formattedHandle,
    isHandleValid,
    channelDescription,
    setChannelDescription,
    portfolioLinks,
    setPortfolioLinks,
    agreedToTerms,
    setAgreedToTerms,
    handleSubmit,
    refresh: loadMyApplication,
  };
}