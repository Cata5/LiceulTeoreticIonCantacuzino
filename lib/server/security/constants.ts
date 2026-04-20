export const SESSION_COOKIE_NAME = "admin_session";
export const CSRF_COOKIE_NAME = "admin_csrf";

export const SESSION_DURATION_SECONDS = 60 * 60 * 8;

export const MAX_JSON_BODY_BYTES = 1024 * 1024;
export const MAX_LOGIN_BODY_BYTES = 16 * 1024;
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
export const MAX_PDF_SIZE_BYTES = 600 * 1024 * 1024;
export const MAX_UPLOAD_BODY_BYTES = MAX_PDF_SIZE_BYTES + 256 * 1024;
