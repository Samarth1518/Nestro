"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ChipToggle } from "@/components/ui/chip-toggle";
import { ImageUploader, type UploadedImage } from "@/components/owner/image-uploader";
import { listingSchema, type ListingInput } from "@/lib/validators/listing";
import {
  AUDIENCE_LABELS,
  DURATION_LABELS,
  FACILITY_LABELS,
  GENDER_LABELS,
  RULE_LABELS,
  STATUS_LABELS,
  TYPE_LABELS,
} from "@/lib/listing-labels";
import {
  AUDIENCE_TAGS,
  DURATION_TYPES,
  FACILITIES,
  GENDERS,
  LISTING_STATUSES,
  LISTING_TYPES,
  RULES,
} from "@/lib/listing-enums";

type FormValues = ListingInput;

interface Props {
  initial?: Partial<FormValues> & { id?: string };
  mode: "create" | "edit";
}

export function ListingForm({ initial, mode }: Props) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(listingSchema),
    defaultValues: {
      title: "",
      description: "",
      type: "pg",
      rent: 0,
      deposit: 0,
      city: "",
      locality: "",
      address: "",
      gender: "unisex",
      audienceTags: [],
      durationType: "flexible",
      minStayDays: null,
      maxStayDays: null,
      availableFrom: "",
      status: "active",
      images: [],
      facilities: [],
      rules: [],
      ...initial,
    },
  });

  const images = watch("images");
  const audienceTags = watch("audienceTags");
  const facilities = watch("facilities");
  const rules = watch("rules");
  const gender = watch("gender");
  const type = watch("type");
  const durationType = watch("durationType");
  const status = watch("status");

  function toggleInArray<T extends string>(
    field: "audienceTags" | "facilities" | "rules",
    value: T
  ) {
    const current = watch(field) as T[];
    const next = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    setValue(field, next as never, { shouldValidate: true });
  }

  const onSubmit = async (data: FormValues) => {
    setServerError(null);

    const payload = {
      ...data,
      rent: Number(data.rent),
      deposit: Number(data.deposit),
      minStayDays:
        data.minStayDays === null || (data.minStayDays as unknown) === ""
          ? null
          : Number(data.minStayDays),
      maxStayDays:
        data.maxStayDays === null || (data.maxStayDays as unknown) === ""
          ? null
          : Number(data.maxStayDays),
    };

    const url =
      mode === "create" ? "/api/listings" : `/api/listings/${initial?.id}`;
    const method = mode === "create" ? "POST" : "PATCH";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const body = (await res.json().catch(() => null)) as
        | { error?: Record<string, string[]> | string }
        | null;
      const flatError =
        typeof body?.error === "string"
          ? body.error
          : Object.values(body?.error ?? {})[0]?.[0] ||
            "Could not save listing.";
      setServerError(flatError);
      return;
    }

    router.push("/owner");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-10">
      <Section title="Basics" desc="The headline buyers see first.">
        <div className="space-y-1.5">
          <Label htmlFor="title">Title</Label>
          <Input id="title" placeholder="Spacious PG near Whitefield" {...register("title")} />
          {errors.title && <FieldError>{errors.title.message}</FieldError>}
        </div>

        <div className="space-y-1.5">
          <Label>Property type</Label>
          <div className="flex flex-wrap gap-2">
            {LISTING_TYPES.map((t) => (
              <ChipToggle
                key={t}
                active={type === t}
                onClick={() => setValue("type", t, { shouldValidate: true })}
              >
                {TYPE_LABELS[t]}
              </ChipToggle>
            ))}
          </div>
          {errors.type && <FieldError>{errors.type.message}</FieldError>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            rows={5}
            placeholder="Describe the place, vibe, neighbourhood, what's included…"
            {...register("description")}
          />
          {errors.description && <FieldError>{errors.description.message}</FieldError>}
        </div>
      </Section>

      <Section title="Photos" desc="At least one photo. The first one is your cover.">
        <Controller
          name="images"
          control={control}
          render={({ field }) => (
            <ImageUploader
              value={field.value as UploadedImage[]}
              onChange={(next) => field.onChange(next)}
            />
          )}
        />
        {errors.images && <FieldError>{errors.images.message as string}</FieldError>}
        <p className="text-xs text-muted-foreground">{images.length} photo(s)</p>
      </Section>

      <Section title="Pricing" desc="Monthly rent + refundable deposit. Stepped by ₹500.">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="rent">Rent (₹/month)</Label>
            <Input
              id="rent"
              type="number"
              inputMode="numeric"
              step={500}
              min={0}
              {...register("rent", { valueAsNumber: true })}
            />
            {errors.rent && <FieldError>{errors.rent.message}</FieldError>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="deposit">Deposit (₹)</Label>
            <Input
              id="deposit"
              type="number"
              inputMode="numeric"
              step={500}
              min={0}
              {...register("deposit", { valueAsNumber: true })}
            />
            {errors.deposit && <FieldError>{errors.deposit.message}</FieldError>}
          </div>
        </div>
      </Section>

      <Section title="Location" desc="Help renters know where you are.">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="city">City</Label>
            <Input id="city" placeholder="Bengaluru" {...register("city")} />
            {errors.city && <FieldError>{errors.city.message}</FieldError>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="locality">Locality / Area</Label>
            <Input id="locality" placeholder="Whitefield" {...register("locality")} />
            {errors.locality && <FieldError>{errors.locality.message}</FieldError>}
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="address">Address</Label>
          <Input
            id="address"
            placeholder="Building/landmark/street"
            {...register("address")}
          />
          {errors.address && <FieldError>{errors.address.message}</FieldError>}
        </div>
      </Section>

      <Section title="Stay & audience" desc="Who is this best suited for?">
        <div className="space-y-1.5">
          <Label>Gender</Label>
          <div className="flex flex-wrap gap-2">
            {GENDERS.map((g) => (
              <ChipToggle
                key={g}
                active={gender === g}
                onClick={() => setValue("gender", g, { shouldValidate: true })}
              >
                {GENDER_LABELS[g]}
              </ChipToggle>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Best for</Label>
          <div className="flex flex-wrap gap-2">
            {AUDIENCE_TAGS.map((tag) => (
              <ChipToggle
                key={tag}
                active={audienceTags.includes(tag)}
                onClick={() => toggleInArray("audienceTags", tag)}
              >
                {AUDIENCE_LABELS[tag]}
              </ChipToggle>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Stay duration</Label>
          <div className="flex flex-wrap gap-2">
            {DURATION_TYPES.map((d) => (
              <ChipToggle
                key={d}
                active={durationType === d}
                onClick={() => setValue("durationType", d, { shouldValidate: true })}
              >
                {DURATION_LABELS[d]}
              </ChipToggle>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="minStayDays">Min stay (days)</Label>
            <Input
              id="minStayDays"
              type="number"
              inputMode="numeric"
              placeholder="e.g. 30"
              {...register("minStayDays", {
                setValueAs: (v) => (v === "" || v === null ? null : Number(v)),
              })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="maxStayDays">Max stay (days)</Label>
            <Input
              id="maxStayDays"
              type="number"
              inputMode="numeric"
              placeholder="optional"
              {...register("maxStayDays", {
                setValueAs: (v) => (v === "" || v === null ? null : Number(v)),
              })}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="availableFrom">Available from</Label>
          <Input
            id="availableFrom"
            type="date"
            {...register("availableFrom")}
          />
        </div>
      </Section>

      <Section title="Facilities" desc="What's included with the place?">
        <div className="flex flex-wrap gap-2">
          {FACILITIES.map((f) => (
            <ChipToggle
              key={f}
              active={facilities.includes(f)}
              onClick={() => toggleInArray("facilities", f)}
            >
              {FACILITY_LABELS[f]}
            </ChipToggle>
          ))}
        </div>
      </Section>

      <Section title="House rules" desc="Set expectations upfront.">
        <div className="flex flex-wrap gap-2">
          {RULES.map((r) => (
            <ChipToggle
              key={r}
              active={rules.includes(r)}
              onClick={() => toggleInArray("rules", r)}
            >
              {RULE_LABELS[r]}
            </ChipToggle>
          ))}
        </div>
      </Section>

      <Section title="Status" desc="Hide a listing temporarily without deleting it.">
        <div className="flex flex-wrap gap-2">
          {LISTING_STATUSES.map((s) => (
            <ChipToggle
              key={s}
              active={status === s}
              onClick={() => setValue("status", s, { shouldValidate: true })}
            >
              {STATUS_LABELS[s]}
            </ChipToggle>
          ))}
        </div>
      </Section>

      {serverError && (
        <p className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          {serverError}
        </p>
      )}

      <div className="flex items-center justify-end gap-3 pt-2">
        <Button
          type="button"
          variant="ghost"
          onClick={() => router.push("/owner")}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting} size="lg">
          {isSubmitting
            ? "Saving…"
            : mode === "create"
              ? "Publish listing"
              : "Save changes"}
        </Button>
      </div>
    </form>
  );
}

function Section({
  title,
  desc,
  children,
}: {
  title: string;
  desc: string;
  children: React.ReactNode;
}) {
  return (
    <section className="grid gap-6 border-t pt-8 first:border-t-0 first:pt-0 md:grid-cols-[220px_1fr]">
      <div>
        <h2 className="font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function FieldError({ children }: { children: React.ReactNode }) {
  return <p className="text-xs text-destructive">{children}</p>;
}
