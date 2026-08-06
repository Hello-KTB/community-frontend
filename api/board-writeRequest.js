import { getServerUrl } from '../utils/function.js';
import { requestJson } from '../utils/request.js';

export const createPost = boardData => {
    const result = requestJson(`${getServerUrl()}/v1/posts`, {
        method: 'POST',
        body: JSON.stringify(boardData),
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'include',
    });
    return result;
};

export const updatePost = (postId, boardData) => {
    const result = requestJson(`${getServerUrl()}/v1/posts/${postId}`, {
        method: 'PATCH',
        body: JSON.stringify(boardData),
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'include',
    });

    return result;
};

/**
 * S3 Presigned URL 방식 이미지 업로드
 * @param {File} file 업로드할 이미지 파일 객체
 */
export const fileUpload = async (file) => {
    // 1단계: 백엔드에 Presigned URL 발급 요청 (/v1/posts/upload/presigned-url)
    const filename = encodeURIComponent(file.name);
    const presignedResult = await requestJson(
        `${getServerUrl()}/v1/posts/upload/presigned-url?filename=${filename}`,
        {
            method: 'POST',
            credentials: 'include',
        }
    );

    if (!presignedResult.ok) {
        return presignedResult; // 발급 실패 시 실패 결과 반환
    }

    // 백엔드 응답에서 presignedUrl과 fileUrl 추출
    const { presignedUrl, fileUrl } = presignedResult.data;

    // 2단계: 발급받은 Presigned URL로 S3에 파일 직접 PUT 업로드
    const s3Response = await fetch(presignedUrl, {
        method: 'PUT',
        headers: {
            'Content-Type': file.type, // 파일의 MIME 타입 (image/png, image/jpeg 등)
        },
        body: file, // File 객체 직접 전달
    });

    // S3 업로드 성공 시, 게시글 작성 시 활용할 최종 fileUrl을 담아서 반환
    if (s3Response.ok) {
        return {
            ok: true,
            status: 200,
            data: { fileUrl: fileUrl }
        };
    } else {
        return { ok: false, status: s3Response.status };
    }
};

export const getBoardItem = postId => {
    const result = requestJson(getServerUrl() + `/v1/posts/${postId}`, {
        method: 'GET',
        credentials: 'include',
    });

    return result;
};