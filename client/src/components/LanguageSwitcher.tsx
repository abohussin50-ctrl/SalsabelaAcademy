import { useLanguage } from "@/hooks/use-language";
import { Button } from "@/components/ui/button";
import { Languages } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function LanguageSwitcher() {
  const { language, setLanguage, isRTL } = useLanguage();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="ghost" 
          size="sm" 
          className="flex items-center gap-2 px-3 py-1.5 h-auto font-medium text-slate-600 hover:text-primary hover:bg-primary/5 transition-all rounded-full border border-slate-100 bg-white/50 shadow-sm"
        >
          <Languages className="w-4 h-4 text-primary" />
          <span className="text-xs uppercase tracking-wider">{language === "en" ? "EN" : "AR"}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align={isRTL ? "start" : "end"} className="w-36 mt-2 rounded-xl border-slate-100 shadow-xl">
        <DropdownMenuItem 
          onClick={() => setLanguage("en")}
          className={`cursor-pointer py-2.5 px-4 rounded-lg transition-colors ${language === "en" ? "bg-primary/10 text-primary font-bold" : "hover:bg-slate-50"}`}
        >
          English
        </DropdownMenuItem>
        <DropdownMenuItem 
          onClick={() => setLanguage("ar")}
          className={`cursor-pointer py-2.5 px-4 rounded-lg transition-colors font-arabic ${language === "ar" ? "bg-primary/10 text-primary font-bold" : "hover:bg-slate-50"}`}
        >
          العربية
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
