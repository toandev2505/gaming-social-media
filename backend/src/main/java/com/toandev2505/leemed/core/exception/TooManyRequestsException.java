package com.toandev2505.leemed.core.exception;

public class TooManyRequestsException extends RuntimeException{

    public TooManyRequestsException(String message) {
        super(message);
    }
}
