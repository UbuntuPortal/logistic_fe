interface CloudinaryUploadResponse {
  secure_url: string;
  // Add other fields you might need from Cloudinary response
}

export const uploadToCloudinary = async (
  file: File,
  folder?: string
): Promise<string> => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append(
    "upload_preset",
    process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "ubuntu"
  );

  // Add folder if provided
  if (folder) {
    formData.append("folder", `logistics-portal/${folder}`);
  }

  formData.append("resource_type", "auto");

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${
      process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
    }/auto/upload`,
    {
      method: "POST",
      body: formData,
    }
  );

  if (!response.ok) {
    const error = await response.text();
    console.error("Upload failed:", error);
    throw new Error(`Upload failed: ${error}`);
  }

  const data: CloudinaryUploadResponse = await response.json();
  return data.secure_url;
};

export const deleteFromCloudinary = async (publicId: string): Promise<void> => {
  // Implementation for deletion if needed
  // Note: This requires server-side implementation with your Cloudinary secret key
};

export const getPublicIdFromUrl = (url: string): string | null => {
  // Extract public ID from Cloudinary URL
  const matches = url.match(/upload\/(?:v\d+\/)?([^/]+)/);
  return matches ? matches[1] : null;
};
