// "use client";

// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { cn } from "@/lib/utils";
// import { UploadCloud } from "lucide-react";
// import { ChangeEvent, useState } from "react";
// import { uploadToCloudinary } from "@/lib/cloudinary";
// import { toast } from "sonner";
// import Image from "next/image";

// type ToastType = "success" | "error" | "info" | "warning";

// type ToastFunction = (message: string, options?: { type?: ToastType }) => void;

// interface FileUploadProps {
//   label?: string;
//   value?: string;
//   onChange: (url: string) => void;
//   folder?: string;
//   className?: string;
//   accept?: string;
//   disabled?: boolean;
// }

// export function FileUpload({
//   label = "Upload file",
//   value,
//   onChange,
//   folder,
//   className,
//   accept = "*",
//   disabled = false,
// }: FileUploadProps) {
//   const [isUploading, setIsUploading] = useState(false);

//   const showToast: ToastFunction = (message, options = { type: "error" }) => {
//     const { type } = options;
//     switch (type) {
//       case "success":
//         return toast.success(message);
//       case "error":
//         return toast.error(message);
//       case "info":
//         return toast.info(message);
//       case "warning":
//         return toast.warning(message);
//       default:
//         return toast(message);
//     }
//   };

//   const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
//     const file = e.target.files?.[0];
//     if (!file) return;

//     // File type validation
//     const isImageWildcard = accept === "image/*";
//     let isAccepted = false;

//     if (isImageWildcard) {
//       // For images, check MIME type
//       isAccepted = file.type.startsWith("image/");
//     } else {
//       // For documents, check file extension
//       const fileExtension = file.name.split(".").pop()?.toLowerCase() || "";
//       const allowedExtensions = accept
//         .split(",")
//         .map(ext => ext.trim().replace(/^\./, ""));
//       isAccepted = allowedExtensions.some(
//         ext =>
//           fileExtension &&
//           ext &&
//           fileExtension.toLowerCase() === ext.toLowerCase()
//       );
//     }

//     if (!isAccepted) {
//       showToast(`Invalid file type. Please upload a file of type: ${accept}`, {
//         type: "error",
//       });
//       return;
//     }

//     // Optional: Add file size validation
//     const maxSize = 5 * 1024 * 1024; // 5MB
//     if (file.size > maxSize) {
//       toast.error("File too large. Maximum file size is 5MB");
//       return;
//     }

//     try {
//       setIsUploading(true);
//       const url = await uploadToCloudinary(file, folder);
//       onChange(url);
//     } catch (error) {
//       console.error("Upload failed:", error);
//       showToast("Failed to upload file. Please try again.", { type: "error" });
//     } finally {
//       setIsUploading(false);
//     }
//   };

//   return (
//     <div className={cn("space-y-2", className)}>
//       {label && <Label htmlFor="file-upload">{label}</Label>}
//       <div className="flex items-center gap-4">
//         <div className="relative flex-1">
//           <Input
//             id="file-upload"
//             type="file"
//             className="sr-only"
//             onChange={handleFileChange}
//             accept={accept}
//             disabled={disabled || isUploading}
//           />
//           <Label
//             htmlFor="file-upload"
//             className={cn(
//               "flex w-full cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-4 py-6",
//               "transition-colors hover:bg-accent/50",
//               disabled && "cursor-not-allowed opacity-50",
//               isUploading && "cursor-wait opacity-70"
//             )}
//           >
//             <UploadCloud className="mb-2 h-8 w-8 text-muted-foreground" />
//             <span className="text-sm text-muted-foreground">
//               {isUploading
//                 ? "Uploading..."
//                 : "Click to upload or drag and drop"}
//             </span>
//             <span className="text-xs text-muted-foreground">
//               {accept.includes("*") ? "Any file type" : `Accepted: ${accept}`}
//             </span>
//           </Label>
//         </div>

//         {value && (
//           <div className="relative h-16 w-16 overflow-hidden rounded-md border">
//             <Image
//               src={value}
//               alt="Preview"
//               fill
//               className="object-cover"
//               sizes="64px"
//               priority={false}
//             />
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }
"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { UploadCloud, FileText } from "lucide-react";
import { ChangeEvent, useState } from "react";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { toast } from "sonner";
import Image from "next/image";

type ToastType = "success" | "error" | "info" | "warning";
type ToastFunction = (message: string, options?: { type?: ToastType }) => void;

interface FileUploadProps {
  label?: string;
  value?: string;
  onChange: (url: string) => void;
  folder?: string;
  className?: string;
  accept?: string;
  disabled?: boolean;
}

export function FileUpload({
  label = "Upload file",
  value,
  onChange,
  folder,
  className,
  accept = "*",
  disabled = false,
}: FileUploadProps) {
  const [isUploading, setIsUploading] = useState(false);

  const showToast: ToastFunction = (message, options = { type: "error" }) => {
    const { type } = options;
    switch (type) {
      case "success":
        return toast.success(message);
      case "error":
        return toast.error(message);
      case "info":
        return toast.info(message);
      case "warning":
        return toast.warning(message);
      default:
        return toast(message);
    }
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validation
    const isImageWildcard = accept;
    let isAccepted = false;

    if (isImageWildcard) {
      isAccepted = file.type.startsWith("image/");
    } else {
      const fileExtension = file.name.split(".").pop()?.toLowerCase() || "";
      const allowedExtensions = accept
        .split(",")
        .map(ext => ext.trim().replace(/^\./, ""));
      isAccepted = allowedExtensions.some(
        ext => fileExtension && fileExtension === ext.toLowerCase()
      );
    }

    if (!isAccepted) {
      showToast(`Invalid file type. Please upload: ${accept}`, {
        type: "error",
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showToast("File too large. Maximum file size is 5MB", { type: "error" });
      return;
    }

    try {
      setIsUploading(true);
      const url = await uploadToCloudinary(file, folder);
      onChange(url);
      showToast("File uploaded successfully", { type: "success" });
    } catch (error) {
      console.error("Upload failed:", error);
      showToast("Failed to upload file. Please try again.", { type: "error" });
    } finally {
      setIsUploading(false);
    }
  };

  const isImage = value ? /\.(jpg|jpeg|png|gif|webp)$/i.test(value) : false;

  return (
    <div className={cn("space-y-2", className)}>
      {label && <Label htmlFor="file-upload">{label}</Label>}

      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Input
            id="file-upload"
            type="file"
            className="sr-only"
            onChange={handleFileChange}
            accept={accept}
            disabled={disabled || isUploading}
          />
          <Label
            htmlFor="file-upload"
            className={cn(
              "flex w-full cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-4 py-6",
              "transition-colors hover:bg-accent/50",
              disabled && "cursor-not-allowed opacity-50",
              isUploading && "cursor-wait opacity-70"
            )}
          >
            <UploadCloud className="mb-2 h-8 w-8 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              {isUploading
                ? "Uploading..."
                : "Click to upload or drag and drop"}
            </span>
            <span className="text-xs text-muted-foreground">
              {accept.includes("*") ? "Any file type" : `Accepted: ${accept}`}
            </span>
          </Label>
        </div>

        {value && (
          <div className="relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-md border bg-gray-50">
            {isImage ? (
              <Image
                src={value}
                alt="Preview"
                fill
                className="object-cover"
                sizes="64px"
                priority={false}
              />
            ) : (
              <a
                href={value}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center text-xs text-blue-600 underline"
              >
                <FileText className="h-6 w-6 text-blue-500" />
                View
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
