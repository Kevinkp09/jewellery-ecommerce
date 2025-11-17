"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Upload } from "lucide-react";

interface CategoryFormData {
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  image: string;
  banner: string;
  displayOnHomepage: boolean;
  displayOrder: number;
  position: number;
  status: "active" | "inactive";
  metaTitle: string;
  metaDescription: string;
  focusKeywords: string[];
  canonicalUrl: string;
  ogImage: string;
  commissionRate: number;
  featured: boolean;
  showProductCount: boolean;
}

interface CategoryFormPageProps {
  categoryId?: string;
}

export function CategoryFormPage({ categoryId }: CategoryFormPageProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [keywordInput, setKeywordInput] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const imageInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);
  const ogImageInputRef = useRef<HTMLInputElement>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [uploadingOgImage, setUploadingOgImage] = useState(false);

  const [formData, setFormData] = useState<CategoryFormData>({
    name: "",
    slug: "",
    description: "",
    shortDescription: "",
    image: "",
    banner: "",
    displayOnHomepage: true,
    displayOrder: 0,
    position: 0,
    status: "active",
    metaTitle: "",
    metaDescription: "",
    focusKeywords: [],
    canonicalUrl: "",
    ogImage: "",
    commissionRate: 0,
    featured: false,
    showProductCount: true,
  });

  useEffect(() => {
    if (categoryId) {
      fetchCategory();
    }
  }, [categoryId]);

  const fetchCategory = async () => {
    try {
      setLoading(true);
      console.log("[v0] Fetching category:", categoryId);
      const response = await fetch(`/api/admin/categories/${categoryId}`);
      if (response.ok) {
        const data = await response.json();
        console.log("[v0] Fetched category data:", data);
        setFormData((prev) => ({
          ...prev,
          ...data,
          focusKeywords: Array.isArray(data.focusKeywords)
            ? data.focusKeywords
            : [],
          status: data.status || "active",
        }));
      } else {
        const error = await response.json();
        console.error("[v0] Failed to fetch category:", error);
        toast({
          title: "Error",
          description: error.error || "Failed to load category details",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("[v0] Failed to fetch category:", error);
      toast({
        title: "Error",
        description: "Failed to load category details",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    // Convert number fields to integers
    const processedValue =
      name === "position" ||
      name === "displayOrder" ||
      name === "commissionRate"
        ? value === ""
          ? 0
          : parseInt(value) || 0
        : value;

    setFormData((prev) => ({ ...prev, [name]: processedValue }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }

    // Auto-generate slug from name
    if (name === "name" && !categoryId) {
      const slug = value
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/^-+|-+$/g, "");
      setFormData((prev) => ({ ...prev, slug }));
    }
  };

  const handleAddKeyword = () => {
    if (keywordInput.trim()) {
      setFormData((prev) => ({
        ...prev,
        focusKeywords: [...prev.focusKeywords, keywordInput.trim()],
      }));
      setKeywordInput("");
    }
  };

  const handleRemoveKeyword = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      focusKeywords: prev.focusKeywords.filter((_, i) => i !== index),
    }));
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = "Category name is required";
    if (!formData.slug.trim()) newErrors.slug = "Slug is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const url = categoryId
        ? `/api/admin/categories/${categoryId}`
        : "/api/admin/categories";
      const method = categoryId ? "PUT" : "POST";

      const { _id, createdAt, updatedAt, ...submitData } = formData as any;

      console.log("[v0] Submitting category data:", submitData);

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submitData),
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: `Category ${
            categoryId ? "updated" : "created"
          } successfully`,
        });
        router.push("/admin/categories");
      } else {
        const error = await response.json();
        console.error("[v0] Server error:", error);
        toast({
          title: "Error",
          description:
            error.details || error.error || "Failed to save category",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("[v0] Submit error:", error);
      toast({
        title: "Error",
        description: "An error occurred while saving the category",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (
    file: File,
    field: "image" | "banner" | "ogImage"
  ) => {
    if (!file) return;

    console.log("[v0] Starting upload for field:", field);
    console.log("[v0] File details:", {
      name: file.name,
      size: file.size,
      type: file.type,
    });

    // Set loading state based on field
    if (field === "image") setUploadingImage(true);
    if (field === "banner") setUploadingBanner(true);
    if (field === "ogImage") setUploadingOgImage(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      console.log("[v0] Sending upload request...");
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      console.log("[v0] Upload response status:", response.status);

      if (response.ok) {
        const data = await response.json();
        console.log("[v0] Upload successful, URL:", data.url);
        setFormData((prev) => ({ ...prev, [field]: data.url }));
        toast({
          title: "Success",
          description: "Image uploaded successfully",
        });
      } else {
        const errorData = await response.json();
        console.error("[v0] Upload failed:", errorData);
        throw new Error(
          errorData.details || errorData.error || "Upload failed"
        );
      }
    } catch (error) {
      console.error("[v0] Image upload error:", error);
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : "Failed to upload image",
        variant: "destructive",
      });
    } finally {
      if (field === "image") setUploadingImage(false);
      if (field === "banner") setUploadingBanner(false);
      if (field === "ogImage") setUploadingOgImage(false);
    }
  };

  if (loading && categoryId) {
    return (
      <div className="flex items-center justify-center h-96">Loading...</div>
    );
  }

  return (
    <div className="space-y-6 max-w-full mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push("/admin/categories")}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-3xl font-bold">
            {categoryId ? "Edit Category" : "Add New Category"}
          </h1>
        </div>
      </div>

      {/* Basic Information */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-6">Basic Information</h2>
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="name" className="mb-2 block">
                Category Name *
              </Label>
              <Input
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="e.g., Electronics, Fashion"
              />
              {errors.name && (
                <span className="text-sm text-destructive mt-1 block">
                  {errors.name}
                </span>
              )}
            </div>
            <div>
              <Label htmlFor="slug" className="mb-2 block">
                URL Slug *
              </Label>
              <Input
                id="slug"
                name="slug"
                value={formData.slug}
                onChange={handleInputChange}
                placeholder="auto-generated"
              />
              {errors.slug && (
                <span className="text-sm text-destructive mt-1 block">
                  {errors.slug}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <Label htmlFor="status" className="text-base font-medium">
                Status *
              </Label>
              <p className="text-sm text-muted-foreground">
                Make this category{" "}
                {formData.status === "active" ? "active" : "inactive"}
              </p>
            </div>
            <Switch
              id="status"
              checked={formData.status === "active"}
              onCheckedChange={(checked) =>
                setFormData((prev) => ({
                  ...prev,
                  status: checked ? "active" : "inactive",
                }))
              }
            />
          </div>

          <div>
            <Label htmlFor="shortDescription" className="mb-2 block">
              Short Description
            </Label>
            <Input
              id="shortDescription"
              name="shortDescription"
              value={formData.shortDescription}
              onChange={handleInputChange}
              placeholder="Brief description for listing"
            />
          </div>

          <div>
            <Label htmlFor="description" className="mb-2 block">
              Full Description
            </Label>
            <Textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Detailed category information"
              rows={4}
            />
          </div>

          <div>
            <Label htmlFor="position" className="mb-2 block">
              Position *
            </Label>
            <Input
              id="position"
              name="position"
              type="number"
              min="0"
              value={formData.position}
              onChange={handleInputChange}
              placeholder="Position order (lower numbers appear first)"
            />
            <p className="text-sm text-muted-foreground mt-1">
              Lower numbers appear first in lists
            </p>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-6">Media</h2>
        <div className="space-y-6">
          <div>
            <Label htmlFor="image" className="mb-2 block">
              Category Image/Icon
            </Label>
            <div className="flex gap-2">
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleImageUpload(file, "image");
                }}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => imageInputRef.current?.click()}
                disabled={uploadingImage}
              >
                <Upload className="h-4 w-4 mr-2" />
                {uploadingImage ? "Uploading..." : "Upload Category Image"}
              </Button>
            </div>
            {formData.image && (
              <div className="mt-4 p-2 border rounded-lg bg-muted/50">
                <p className="text-sm text-muted-foreground mb-2">Preview:</p>
                <img
                  src={formData.image || "/placeholder.svg"}
                  alt="Category Preview"
                  className="h-32 w-32 object-cover rounded border bg-white"
                />
              </div>
            )}
          </div>

          <div>
            <Label htmlFor="banner" className="mb-2 block">
              Category Banner
            </Label>
            <div className="flex gap-2">
              <input
                ref={bannerInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleImageUpload(file, "banner");
                }}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => bannerInputRef.current?.click()}
                disabled={uploadingBanner}
              >
                <Upload className="h-4 w-4 mr-2" />
                {uploadingBanner ? "Uploading..." : "Upload Banner Image"}
              </Button>
            </div>
            {formData.banner && (
              <div className="mt-4 p-2 border rounded-lg bg-muted/50">
                <p className="text-sm text-muted-foreground mb-2">Preview:</p>
                <img
                  src={formData.banner || "/placeholder.svg"}
                  alt="Banner Preview"
                  className="h-32 w-auto max-w-full object-cover rounded border bg-white"
                />
              </div>
            )}
          </div>

          <div>
            <Label htmlFor="ogImage" className="mb-2 block">
              Social Media Image (Open Graph)
            </Label>
            <div className="flex gap-2">
              <input
                ref={ogImageInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleImageUpload(file, "ogImage");
                }}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => ogImageInputRef.current?.click()}
                disabled={uploadingOgImage}
              >
                <Upload className="h-4 w-4 mr-2" />
                {uploadingOgImage
                  ? "Uploading..."
                  : "Upload Social Media Image"}
              </Button>
            </div>
            {formData.ogImage && (
              <div className="mt-4 p-2 border rounded-lg bg-muted/50">
                <p className="text-sm text-muted-foreground mb-2">Preview:</p>
                <img
                  src={formData.ogImage || "/placeholder.svg"}
                  alt="OG Preview"
                  className="h-32 w-auto max-w-full object-cover rounded border bg-white"
                />
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* SEO Settings */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-6">SEO Settings</h2>
        <div className="space-y-6">
          <div>
            <Label htmlFor="metaTitle" className="mb-2 block">
              Meta Title ({formData.metaTitle.length}/60)
            </Label>
            <Input
              id="metaTitle"
              name="metaTitle"
              value={formData.metaTitle}
              onChange={handleInputChange}
              placeholder="Page title for search engines"
              maxLength={60}
            />
          </div>

          <div>
            <Label htmlFor="metaDescription" className="mb-2 block">
              Meta Description ({formData.metaDescription.length}/160)
            </Label>
            <Textarea
              id="metaDescription"
              name="metaDescription"
              value={formData.metaDescription}
              onChange={handleInputChange}
              placeholder="Description for search engines"
              maxLength={160}
              rows={3}
            />
          </div>

          <div>
            <Label className="mb-2 block">Focus Keywords</Label>
            <div className="flex gap-2 mb-2">
              <Input
                value={keywordInput}
                onChange={(e) => setKeywordInput(e.target.value)}
                placeholder="Add keyword and press Enter"
                onKeyPress={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddKeyword();
                  }
                }}
              />
              <Button onClick={handleAddKeyword} type="button">
                Add
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {(Array.isArray(formData.focusKeywords)
                ? formData.focusKeywords
                : []
              ).map((keyword, index) => (
                <div
                  key={index}
                  className="bg-primary/10 px-3 py-1 rounded-full flex items-center gap-2"
                >
                  <span className="text-sm">{keyword}</span>
                  <button
                    onClick={() => handleRemoveKeyword(index)}
                    className="text-sm text-destructive hover:text-destructive/80"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <Label htmlFor="canonicalUrl" className="mb-2 block">
              Canonical URL
            </Label>
            <Input
              id="canonicalUrl"
              name="canonicalUrl"
              value={formData.canonicalUrl}
              onChange={handleInputChange}
              placeholder="https://example.com/category"
            />
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-6">Display Settings</h2>
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Checkbox
              id="displayOnHomepage"
              checked={formData.displayOnHomepage}
              onCheckedChange={(val) =>
                setFormData((prev) => ({ ...prev, displayOnHomepage: !!val }))
              }
            />
            <Label htmlFor="displayOnHomepage" className="cursor-pointer">
              Display on Homepage
            </Label>
          </div>

          <div className="flex items-center gap-2">
            <Checkbox
              id="featured"
              checked={formData.featured}
              onCheckedChange={(val) =>
                setFormData((prev) => ({ ...prev, featured: !!val }))
              }
            />
            <Label htmlFor="featured" className="cursor-pointer">
              Mark as Featured Category
            </Label>
          </div>

          <div className="flex items-center gap-2">
            <Checkbox
              id="showProductCount"
              checked={formData.showProductCount}
              onCheckedChange={(val) =>
                setFormData((prev) => ({ ...prev, showProductCount: !!val }))
              }
            />
            <Label htmlFor="showProductCount" className="cursor-pointer">
              Show Product Count in Listings
            </Label>
          </div>
        </div>
      </Card>

      {/* Action Buttons */}
      <Card className="p-6">
        <div className="flex justify-end gap-4">
          <Button
            variant="outline"
            onClick={() => router.push("/admin/categories")}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading
              ? "Saving..."
              : categoryId
              ? "Update Category"
              : "Create Category"}
          </Button>
        </div>
      </Card>
    </div>
  );
}
