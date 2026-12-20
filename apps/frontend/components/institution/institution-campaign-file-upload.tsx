"use client";

import { FileUpload } from "@/components/base/file-upload/file-upload";

/** El mismo límite del backend para documentos y evidencias. */
const MAX_BYTES = 50 * 1024 * 1024;

export function InstitutionCampaignFileUpload({
  onUploadComplete,
  allowedExtensions,
  dropLabel = "Arrastra el archivo o",
  selectLabel = "elígelo aquí",
}: {
  onUploadComplete: (file: File) => void;
  allowedExtensions?: readonly string[];
  dropLabel?: string;
  selectLabel?: string;
}) {
  return (
    <FileUpload
      maxBytes={MAX_BYTES}
      onUploadComplete={onUploadComplete}
      allowedExtensions={allowedExtensions}
      dropLabel={dropLabel}
      selectLabel={selectLabel}
      uploadingLabel="Subiendo"
      completeLabel="Archivo listo"
      uploadAriaLabel="Subir un archivo"
      chooseAriaLabel="Elegir un archivo"
      unsupportedLabel={(extensions) =>
        `Solo se aceptan archivos ${extensions}`
      }
      tooLargeLabel={(maxSize) => `Ese archivo pesa más de ${maxSize}`}
    />
  );
}
