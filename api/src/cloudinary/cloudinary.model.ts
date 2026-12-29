export type CloudinaryUploadResult = {
    file_name: string;
    file_type: string;
    public_id: string;
    resource_type: string;
    url: string;
}

export type CloudinaryUploadOption = {
    file_buffer: Buffer;
    file_type: string;
    folder_name: string;
    original_name: string;
}