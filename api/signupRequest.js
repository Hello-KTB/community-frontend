import { getServerUrl } from '../utils/function.js';
import { requestJson } from '../utils/request.js';

export const userSignup = async data => {
    const result = await requestJson(`${getServerUrl()}/v1/users`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });
    return result;
};

export const checkEmail = async email => {
    const result = await requestJson(
        `${getServerUrl()}/v1/users/email/check?email=${email}`,
        {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
        },
    );
    return result;
};

export const checkNickname = async nickname => {
    const result = await requestJson(
        `${getServerUrl()}/v1/users/nickname/check?nickname=${nickname}`,
        {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
        },
    );
    return result;
};

/**
 * 프로필 이미지 S3 Presigned URL 방식 업로드
 */
export const fileUpload = async (file) => {
    // 1단계: 백엔드에 프로필용 Presigned URL 발급 요청
    const filename = encodeURIComponent(file.name);
    const presignedResult = await requestJson(
        `${getServerUrl()}/v1/users/profile/presigned-url?filename=${filename}`,
        {
            method: 'POST',
            credentials: 'include',
        }
    );

    if (!presignedResult.ok) {
        return presignedResult;
    }

    const { presignedUrl, fileUrl } = presignedResult.data;

    // 2단계: S3 버킷으로 직접 PUT 업로드
    const s3Response = await fetch(presignedUrl, {
        method: 'PUT',
        headers: {
            'Content-Type': file.type,
        },
        body: file,
    });

    if (s3Response.ok) {
        return {
            ok: true,
            status: 200,
            data: { profileImageUrl: fileUrl } // DTO에 맞춘 반환값
        };
    } else {
        return { ok: false, status: s3Response.status };
    }
};