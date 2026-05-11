"""
VALERON OS — Security / Authentication
Phase 4: Backend + AI Orchestration Systems

JWT creation, verification, password hashing, and FastAPI dependency utilities.
"""

from datetime import datetime, timedelta, timezone
from typing import Optional, TypedDict

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from passlib.context import CryptContext

from app.core.config import settings

# --------------------------------------------------------------------------- #
# Password hashing
# --------------------------------------------------------------------------- #
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Return True if the plain password matches the hashed version."""
    return pwd_context.verify(plain_password, hashed_password)


def hash_password(password: str) -> str:
    """Return a bcrypt hashed version of *password*."""
    return pwd_context.hash(password)


# --------------------------------------------------------------------------- #
# Token utilities
# --------------------------------------------------------------------------- #
class TokenPayload(TypedDict, total=False):
    """Expected structure of a JWT payload."""
    sub: str                    # subject (user id)
    exp: datetime               # expiry
    iat: datetime               # issued at
    type: str                   # "access" or "refresh"
    role: Optional[str]         # user role


def _create_token(
    subject: str,
    expires_delta: timedelta,
    token_type: str,
    extra_claims: Optional[dict] = None,
) -> str:
    """Internal helper to create a JWT."""
    now = datetime.now(timezone.utc)
    payload: dict = {
        "sub": subject,
        "iat": now,
        "exp": now + expires_delta,
        "type": token_type,
    }
    if extra_claims:
        payload.update(extra_claims)

    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def create_access_token(
    subject: str,
    extra_claims: Optional[dict] = None,
) -> str:
    """Create an access token for *subject* with the configured expiry."""
    expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    return _create_token(subject, expires, "access", extra_claims)


def create_refresh_token(
    subject: str,
    extra_claims: Optional[dict] = None,
) -> str:
    """Create a refresh token for *subject* with the configured expiry."""
    expires = timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    return _create_token(subject, expires, "refresh", extra_claims)


def decode_token(token: str) -> TokenPayload:
    """
    Decode and validate a JWT.

    Raises JWTError if the token is invalid or expired.
    """
    return jwt.decode(
        token,
        settings.SECRET_KEY,
        algorithms=[settings.ALGORITHM],
    )


# --------------------------------------------------------------------------- #
# OAuth2 scheme
# --------------------------------------------------------------------------- #
oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl="/api/v1/auth/login",
    scheme_name="JWT",
)


# --------------------------------------------------------------------------- #
# FastAPI dependency – get current user
# --------------------------------------------------------------------------- #
async def get_current_user_id(
    token: str = Depends(oauth2_scheme),
) -> str:
    """
    Extract the current user's id from a valid JWT.

    To be replaced once a full User model is available.
    """
    try:
        payload = decode_token(token)
        sub: Optional[str] = payload.get("sub")
        if sub is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token: missing subject",
            )
        return sub
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
)
