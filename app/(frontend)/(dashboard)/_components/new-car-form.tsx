"use client";

import { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { CircleDashed } from "lucide-react";
import { toast } from "sonner";
import { addCar } from "@/actions/new-car-action";
import { uploadImage } from "@/actions/upload-image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { NewCarFormValues, newCarSchema } from "@/utils/types";
import VehicleImagePicker, { type QueuedImage } from "./vehicle-image-picker";

const MAX_IMAGES = 12;
const MAX_IMAGE_SIZE_MB = 10;
const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024;

type FieldErrors = Partial<Record<keyof NewCarFormValues, string[]>>;

export function NewCarFormSkeleton() {
  return (
    <div className="space-y-6 max-w-4xl p-6 bg-white rounded-lg shadow-md">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-9 w-full" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-9 w-full" />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-9 w-full" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-9 w-full" />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-9 w-full" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-9 w-full" />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Skeleton className="h-4 w-12" />
          <Skeleton className="h-9 w-full" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-9 w-full" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-4 w-12" />
          <Skeleton className="h-9 w-full" />
        </div>
      </div>
      <div className="space-y-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-32 w-full" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-36 w-full rounded-lg" />
      </div>
      <Skeleton className="h-10 w-48" />
    </div>
  );
}

export default function NewCarForm({
  makes,
}: {
  makes: { id: number; name: string }[];
}) {
  const router = useRouter();
  const activeUrlsRef = useRef<Set<string>>(new Set());

  const [queuedImages, setQueuedImages] = useState<QueuedImage[]>([]);
  const [imageError, setImageError] = useState<string | null>(null);
  const [serverErrors, setServerErrors] = useState<FieldErrors | undefined>();
  const [submitMessage, setSubmitMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{
    current: number;
    total: number;
  } | null>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<NewCarFormValues>({
    resolver: zodResolver(newCarSchema),
  });

  useEffect(() => {
    const urls = activeUrlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const handleAddFiles = (files: FileList | File[]) => {
    setImageError(null);
    const incoming = Array.from(files);
    const messages: string[] = [];

    setQueuedImages((prev) => {
      const remaining = MAX_IMAGES - prev.length;
      if (remaining <= 0) {
        messages.push(`Maximum of ${MAX_IMAGES} images reached.`);
        return prev;
      }

      const next: QueuedImage[] = [];

      for (const file of incoming) {
        if (next.length >= remaining) {
          messages.push(`Only the first ${MAX_IMAGES} images were added.`);
          break;
        }
        if (!file.type.startsWith("image/")) {
          messages.push(`"${file.name}" skipped (not an image file).`);
          continue;
        }
        if (file.size > MAX_IMAGE_SIZE_BYTES) {
          messages.push(
            `"${file.name}" skipped (exceeds ${MAX_IMAGE_SIZE_MB} MB limit).`
          );
          continue;
        }

        const previewUrl = URL.createObjectURL(file);
        activeUrlsRef.current.add(previewUrl);
        next.push({
          id: crypto.randomUUID(),
          file,
          previewUrl,
          status: "queued",
        });
      }

      return next.length > 0 ? [...prev, ...next] : prev;
    });

    if (messages.length > 0) {
      setImageError(messages.join(" "));
    }
  };

  const handleRemoveImage = (id: string) => {
    setImageError(null);
    setQueuedImages((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
        activeUrlsRef.current.delete(target.previewUrl);
      }
      return prev.filter((item) => item.id !== id);
    });
  };

  const handleSetCover = (id: string) => {
    setQueuedImages((prev) => {
      const index = prev.findIndex((item) => item.id === id);
      if (index <= 0) return prev;
      const target = prev[index];
      return [target, ...prev.slice(0, index), ...prev.slice(index + 1)];
    });
  };

  const onSubmit = async (values: NewCarFormValues) => {
    setIsSubmitting(true);
    setServerErrors(undefined);
    setSubmitMessage(null);
    setUploadProgress(null);

    const formData = new FormData();
    formData.set("make", values.make);
    formData.set("model", values.model);
    formData.set("year", String(values.year));
    formData.set("mileage", String(values.mileage));
    formData.set("price", String(values.price));
    formData.set("description", values.description);
    formData.set("transmission", values.transmission);
    formData.set("engine_type", values.engine_type);
    formData.set("condition", values.condition);
    formData.set("capacity", String(values.capacity));

    try {
      const result = await addCar(null, formData);

      if (result.status !== 200 || !result.data?.id) {
        setServerErrors(result.errors as FieldErrors | undefined);
        setSubmitMessage({
          type: "error",
          text: result.message || "Failed to add car.",
        });
        setIsSubmitting(false);
        return;
      }

      const carId = result.data.id;
      const redirectBase = result.redirectBase || "/dashboard/cars";

      let failedCount = 0;

      if (queuedImages.length > 0) {
        setUploadProgress({ current: 0, total: queuedImages.length });

        for (let i = 0; i < queuedImages.length; i++) {
          const item = queuedImages[i];
          setUploadProgress({ current: i + 1, total: queuedImages.length });
          setQueuedImages((prev) =>
            prev.map((img) =>
              img.id === item.id ? { ...img, status: "uploading" } : img
            )
          );

          const imgFormData = new FormData();
          imgFormData.set("car_id", String(carId));
          imgFormData.set("file", item.file);

          const uploadResult = await uploadImage(null, imgFormData);

          if (uploadResult.status === 200) {
            setQueuedImages((prev) =>
              prev.map((img) =>
                img.id === item.id ? { ...img, status: "uploaded" } : img
              )
            );
          } else {
            failedCount += 1;
            setQueuedImages((prev) =>
              prev.map((img) =>
                img.id === item.id
                  ? {
                      ...img,
                      status: "error",
                      error: uploadResult.message || "Upload failed",
                    }
                  : img
              )
            );
          }
        }
      }

      if (failedCount > 0) {
        toast.warning(
          `Vehicle saved, but ${failedCount} image(s) failed to upload. You can retry them on the edit page.`
        );
      } else {
        toast.success(result.message || "Car added successfully.");
      }

      setSubmitMessage({
        type: "success",
        text: result.message || "Car added successfully.",
      });

      router.push(`${redirectBase}/${carId}`);
      router.refresh();
    } catch (error) {
      setSubmitMessage({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "An unexpected error occurred while saving the vehicle.",
      });
      setIsSubmitting(false);
    }
  };

  const buttonLabel = !isSubmitting
    ? "Add Car"
    : uploadProgress
      ? `Uploading images (${uploadProgress.current}/${uploadProgress.total})...`
      : "Saving vehicle...";

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-6 max-w-4xl p-6 bg-white rounded-lg shadow-md"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <Label htmlFor="make" className="block mb-2">
            Make
          </Label>
          <Controller
            name="make"
            control={control}
            render={({ field }) => (
              <Select
                name="make"
                onValueChange={field.onChange}
                value={field.value}
                disabled={isSubmitting}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a car make" />
                </SelectTrigger>
                <SelectContent>
                  {makes.map((make) => (
                    <SelectItem key={make.id} value={make.name}>
                      {make.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {errors.make && (
            <p className="text-red-500 text-sm mt-1">{errors.make.message}</p>
          )}
          {serverErrors?.make && (
            <p className="text-red-500 text-sm mt-1">{serverErrors.make[0]}</p>
          )}
        </div>

        <div>
          <Label htmlFor="model" className="block mb-2">
            Model
          </Label>
          <Input
            id="model"
            {...register("model")}
            disabled={isSubmitting}
            className="w-full"
          />
          {errors.model && (
            <p className="text-red-500 text-sm mt-1">{errors.model.message}</p>
          )}
          {serverErrors?.model && (
            <p className="text-red-500 text-sm mt-1">{serverErrors.model[0]}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <Label htmlFor="capacity" className="block mb-2">
            Capacity
          </Label>
          <Input
            id="capacity"
            type="number"
            step="0.01"
            {...register("capacity", { valueAsNumber: true })}
            disabled={isSubmitting}
            className="w-full"
          />
          {errors.capacity && (
            <p className="text-red-500 text-sm mt-1">
              {errors.capacity.message}
            </p>
          )}
          {serverErrors?.capacity && (
            <p className="text-red-500 text-sm mt-1">
              {serverErrors.capacity[0]}
            </p>
          )}
        </div>

        <div>
          <Label htmlFor="condition" className="block mb-2">
            Condition
          </Label>
          <Controller
            name="condition"
            control={control}
            render={({ field }) => (
              <Select
                name="condition"
                onValueChange={field.onChange}
                value={field.value}
                disabled={isSubmitting}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a car condition" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="new">New</SelectItem>
                  <SelectItem value="used">Used</SelectItem>
                  <SelectItem value="recent_import">Recent Import</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
          {errors.condition && (
            <p className="text-red-500 text-sm mt-1">
              {errors.condition.message}
            </p>
          )}
          {serverErrors?.condition && (
            <p className="text-red-500 text-sm mt-1">
              {serverErrors.condition[0]}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <Label htmlFor="transmission" className="block mb-2">
            Transmission
          </Label>
          <Controller
            name="transmission"
            control={control}
            render={({ field }) => (
              <Select
                name="transmission"
                onValueChange={field.onChange}
                value={field.value}
                disabled={isSubmitting}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select transmission" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="automatic">Automatic</SelectItem>
                  <SelectItem value="manual">Manual</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
          {errors.transmission && (
            <p className="text-red-500 text-sm mt-1">
              {errors.transmission.message}
            </p>
          )}
          {serverErrors?.transmission && (
            <p className="text-red-500 text-sm mt-1">
              {serverErrors.transmission[0]}
            </p>
          )}
        </div>

        <div>
          <Label htmlFor="engine_type" className="block mb-2">
            Engine Type
          </Label>
          <Controller
            name="engine_type"
            control={control}
            render={({ field }) => (
              <Select
                name="engine_type"
                onValueChange={field.onChange}
                value={field.value}
                disabled={isSubmitting}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select engine type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="petrol">Petrol</SelectItem>
                  <SelectItem value="diesel">Diesel</SelectItem>
                  <SelectItem value="hybrid">Hybrid</SelectItem>
                  <SelectItem value="electric">Electric</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
          {errors.engine_type && (
            <p className="text-red-500 text-sm mt-1">
              {errors.engine_type.message}
            </p>
          )}
          {serverErrors?.engine_type && (
            <p className="text-red-500 text-sm mt-1">
              {serverErrors.engine_type[0]}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <Label htmlFor="year" className="block mb-2">
            Year
          </Label>
          <Input
            id="year"
            type="number"
            {...register("year", { valueAsNumber: true })}
            disabled={isSubmitting}
            className="w-full"
          />
          {errors.year && (
            <p className="text-red-500 text-sm mt-1">{errors.year.message}</p>
          )}
          {serverErrors?.year && (
            <p className="text-red-500 text-sm mt-1">{serverErrors.year[0]}</p>
          )}
        </div>

        <div>
          <Label htmlFor="mileage" className="block mb-2">
            Mileage
          </Label>
          <Input
            id="mileage"
            type="number"
            {...register("mileage", { valueAsNumber: true })}
            disabled={isSubmitting}
            className="w-full"
          />
          {errors.mileage && (
            <p className="text-red-500 text-sm mt-1">
              {errors.mileage.message}
            </p>
          )}
          {serverErrors?.mileage && (
            <p className="text-red-500 text-sm mt-1">
              {serverErrors.mileage[0]}
            </p>
          )}
        </div>

        <div>
          <Label htmlFor="price" className="block mb-2">
            Price
          </Label>
          <Input
            id="price"
            type="number"
            step="0.01"
            {...register("price", { valueAsNumber: true })}
            disabled={isSubmitting}
            className="w-full"
          />
          {errors.price && (
            <p className="text-red-500 text-sm mt-1">{errors.price.message}</p>
          )}
          {serverErrors?.price && (
            <p className="text-red-500 text-sm mt-1">{serverErrors.price[0]}</p>
          )}
        </div>
      </div>

      <div>
        <Label htmlFor="description" className="block mb-2">
          Description
        </Label>
        <Textarea
          id="description"
          {...register("description")}
          disabled={isSubmitting}
          className="w-full h-32"
        />
        {errors.description && (
          <p className="text-red-500 text-sm mt-1">
            {errors.description.message}
          </p>
        )}
        {serverErrors?.description && (
          <p className="text-red-500 text-sm mt-1">
            {serverErrors.description[0]}
          </p>
        )}
      </div>

      <VehicleImagePicker
        items={queuedImages}
        disabled={isSubmitting}
        maxFiles={MAX_IMAGES}
        maxFileSizeMb={MAX_IMAGE_SIZE_MB}
        validationError={imageError}
        onAddFiles={handleAddFiles}
        onRemove={handleRemoveImage}
        onSetCover={handleSetCover}
      />

      <div className="flex">
        <Button
          type="submit"
          disabled={isSubmitting}
          className="px-6 py-2 min-w-[220px]"
        >
          {isSubmitting ? (
            <CircleDashed className="mr-2 h-4 w-4 animate-spin" />
          ) : null}
          {buttonLabel}
        </Button>
      </div>

      {submitMessage ? (
        <p
          className={`text-sm mt-4 ${
            submitMessage.type === "success"
              ? "text-emerald-700"
              : "text-red-600"
          }`}
          role="alert"
        >
          {submitMessage.text}
        </p>
      ) : null}
    </form>
  );
}
