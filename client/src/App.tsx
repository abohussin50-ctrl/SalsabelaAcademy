import { Switch, Route, useLocation } from "wouter";
import { lazy, Suspense, useEffect } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "@/hooks/use-language";
import { AuthProvider } from "@/hooks/use-auth";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { AIChatbot } from "@/components/AIChatbot";
import { AnimatePresence, motion } from "framer-motion";
import NProgress from "nprogress";
import "nprogress/nprogress.css";

NProgress.configure({ showSpinner: false, speed: 350, minimum: 0.1 });

const Home = lazy(() => import("@/pages/Home"));
const Courses = lazy(() => import("@/pages/Courses"));
const CourseDetails = lazy(() => import("@/pages/CourseDetails"));
const Teachers = lazy(() => import("@/pages/Teachers"));
const Pricing = lazy(() => import("@/pages/Pricing"));
const Blog = lazy(() => import("@/pages/Blog"));
const BlogPost = lazy(() => import("@/pages/BlogPost"));
const Contact = lazy(() => import("@/pages/Contact"));
const About = lazy(() => import("@/pages/About"));
const Auth = lazy(() => import("@/pages/Auth"));
const Dashboard = lazy(() => import("@/pages/Dashboard"));
const TeacherApplicationPage = lazy(() => import("@/pages/TeacherApplication"));
const Admin = lazy(() => import("@/pages/Admin"));
const AdminPostEditor = lazy(() => import("@/pages/AdminPostEditor"));
const NotFound = lazy(() => import("@/pages/not-found"));

function ScrollToTop() {
  const [location] = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [location]);
  return null;
}

function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

function isPortalRoute(location: string) {
  return location.startsWith("/admin") || location.startsWith("/dashboard") || location.startsWith("/teacher/") || location === "/login" || location === "/register";
}

function Router() {
  const [location] = useLocation();

  useEffect(() => {
    NProgress.start();
    const timer = setTimeout(() => NProgress.done(), 180);
    return () => clearTimeout(timer);
  }, [location]);

  const portal = isPortalRoute(location);

  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<div className="portal-loading" aria-label="Loading"><span className="route-loader" /></div>}>
        <AnimatePresence mode="wait" initial={false}>
          <Switch key={location}>
          <Route path="/">
            <PageTransition><Home /></PageTransition>
          </Route>
          <Route path="/courses">
            <PageTransition><Courses /></PageTransition>
          </Route>
          <Route path="/courses/:id">
            <PageTransition><CourseDetails /></PageTransition>
          </Route>
          <Route path="/teachers">
            <PageTransition><Teachers /></PageTransition>
          </Route>
          <Route path="/pricing">
            <PageTransition><Pricing /></PageTransition>
          </Route>
          <Route path="/blog">
            <PageTransition><Blog /></PageTransition>
          </Route>
          <Route path="/blog/:slug">
            <PageTransition><BlogPost /></PageTransition>
          </Route>
          <Route path="/contact">
            <PageTransition><Contact /></PageTransition>
          </Route>
          <Route path="/about">
            <PageTransition><About /></PageTransition>
          </Route>
          <Route path="/login">
            <Auth />
          </Route>
          <Route path="/register">
            <Auth />
          </Route>
          <Route path="/dashboard">
            <Dashboard />
          </Route>
          <Route path="/teacher/apply">
            <TeacherApplicationPage />
          </Route>
          <Route path="/admin">
            <Admin />
          </Route>
          <Route path="/admin/new">
            <AdminPostEditor />
          </Route>
          <Route path="/admin/edit/:id">
            <AdminPostEditor />
          </Route>
          <Route>
            <PageTransition><NotFound /></PageTransition>
          </Route>
          </Switch>
        </AnimatePresence>
      </Suspense>
      {!portal && <WhatsAppButton />}
      {!portal && <AIChatbot />}
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </AuthProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

export default App;
