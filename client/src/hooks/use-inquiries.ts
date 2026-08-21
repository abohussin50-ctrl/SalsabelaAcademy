import { useMutation } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import type { InsertInquiry } from "@shared/schema";

export type InquiryMeta = {
  language?: string;
  inquiryType?: "trial" | "enroll";
  selectedPlan?: string;
  planPrice?: string;
};

export function useCreateInquiry(language = "en") {
  const { toast } = useToast();
  const isAr = language === "ar";

  return useMutation({
    mutationFn: async (data: InsertInquiry & InquiryMeta) => {
      const res = await fetch(api.inquiries.create.path, {
        method: api.inquiries.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, language }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to submit inquiry");
      }

      return api.inquiries.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      toast({
        title: isAr ? "تم الإرسال!" : "Inquiry Sent!",
        description: isAr
          ? "سنتواصل معك قريباً لتحديد موعد حصتك."
          : "We'll get back to you shortly to schedule your trial.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: isAr ? "خطأ" : "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}
