import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { HelmetProvider } from 'react-helmet-async';
import { lazy, Suspense } from "react";
import { AuthProvider } from "@/contexts/AuthContext";
import { ReferralProvider } from "@/contexts/ReferralContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import PublicRoute from "@/components/PublicRoute";
import PrerenderFallback from "@/components/PrerenderFallback";
const Index = lazy(() => import("./pages/Index"));
const BlogsPage = lazy(() => import("./pages/BlogsPage"));
const ThankYou = lazy(() => import("./pages/ThankYou"));
const FinancialFreedomCalculator = lazy(() => import("./pages/FinancialFreedomCalculator"));
const RealWorthCalculatorPage = lazy(() => import("./pages/RealWorthCalculatorPage"));
const CompassPage = lazy(() => import("./pages/CompassPage"));
const DashboardRealWorthPage = lazy(() => import("./pages/dashboard/DashboardRealWorthPage"));
const RealWorthRatesPage = lazy(() => import("./pages/dashboard/RealWorthRatesPage"));
const AuthPage = lazy(() => import("./components/auth/AuthPage"));
const DashboardLayout = lazy(() => import("./components/dashboard/DashboardLayout"));
const DashboardHome = lazy(() => import("./pages/dashboard/DashboardHome"));

const ReferFriend = lazy(() => import("./pages/dashboard/ReferFriend"));
const SupportPage = lazy(() => import("./pages/dashboard/SupportPage"));
const FinancialCalculatorPage = lazy(() => import("./pages/dashboard/FinancialCalculatorPage"));
const BlogCMSDashboard = lazy(() => import("./pages/dashboard/BlogCMSDashboard"));
const AuthorsDashboard = lazy(() => import("./pages/dashboard/AuthorsDashboard"));
const CTADashboardPage = lazy(() => import("./pages/dashboard/CTADashboard"));
const CTAPlacementPage = lazy(() => import("./pages/dashboard/CTAPlacementPage"));
const CTAAnalyticsPage = lazy(() => import("./pages/dashboard/CTAAnalyticsPage"));
const BookingsDashboard = lazy(() => import("./pages/dashboard/BookingsDashboard"));
const RoleProtectedRoute = lazy(() => import("./components/RoleProtectedRoute"));
const ElevatePage = lazy(() => import("./pages/dashboard/ElevatePage"));
const FootprintsPage = lazy(() => import("./pages/dashboard/FootprintsPage"));
const RaisePage = lazy(() => import("./pages/dashboard/RaisePage"));
const ReflectionsPage = lazy(() => import("./pages/dashboard/ReflectionsPage"));
const KnowYourMarketPage = lazy(() => import("./pages/dashboard/KnowYourMarketPage"));
const DashboardBlogPage = lazy(() => import("./pages/dashboard/DashboardBlogPage"));
const CurationsPage = lazy(() => import("./pages/dashboard/CurationsPage"));
const InsurancePage = lazy(() => import("./pages/dashboard/InsurancePage"));
// import ReadinessFitPage from "./pages/dashboard/ReadinessFitPage";
const LearningHome = lazy(() => import("./pages/learning/LearningHome"));
const LearningSeriesDetail = lazy(() => import("./pages/learning/LearningSeriesDetail"));
const LearningPlayer = lazy(() => import("./pages/learning/LearningPlayer"));
const LearningAchievements = lazy(() => import("./pages/learning/LearningAchievements"));
const LearningLibrary = lazy(() => import("./pages/learning/LearningLibrary"));
const FFRChecklist = lazy(() => import("./pages/ffr/FFRChecklist"));
const FFROpportunities = lazy(() => import("./pages/ffr/FFROpportunities"));
const UnifiedFFRPage = lazy(() => import("./pages/ffr/UnifiedFFRPage"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const TermsOfUse = lazy(() => import("./pages/TermsOfUse"));
const ExpertPanelPage = lazy(() => import("./pages/ExpertPanelPage"));
const ExpertPanelApplyPage = lazy(() => import("./pages/dashboard/ExpertPanelApplyPage"));
const MyArticlesPage = lazy(() => import("./pages/dashboard/MyArticlesPage"));
const ArticleEditorPage = lazy(() => import("./pages/dashboard/ArticleEditorPage"));
const PanelApplicationsPage = lazy(() => import("./pages/dashboard/PanelApplicationsPage"));
const MyProfilePage = lazy(() => import("./pages/dashboard/MyProfilePage"));
const ExpertProfilePage = lazy(() => import("./pages/ExpertProfilePage"));
const BlogPreviewPage = lazy(() => import("./pages/BlogPreviewPage"));
const GlobalFaqsPage = lazy(() => import("./pages/dashboard/GlobalFaqsPage"));
const MarketDataPage = lazy(() => import("./pages/dashboard/MarketDataPage"));
const SubscribersPage = lazy(() => import("./pages/dashboard/SubscribersPage"));
import NotFound from "./pages/NotFound";
import RouteSeo from "./components/RouteSeo";
const EventsPage = lazy(() => import("./pages/EventsPage"));
const EventDetailPage = lazy(() => import("./pages/EventDetailPage"));
const EventConfirmationPage = lazy(() => import("./pages/EventConfirmationPage"));
const DashboardEventsPage = lazy(() => import("./pages/dashboard/DashboardEventsPage"));

// Every page loads on demand. While the first page's code arrives, the
// server's pre-rendered copy stays on screen (PrerenderFallback), so visitors
// see content straight away instead of a spinner.

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <HelmetProvider>
      <AuthProvider>
        <ReferralProvider>
            <TooltipProvider>
              <Toaster />
              <Sonner />
              <BrowserRouter>
                <RouteSeo />
                <Suspense fallback={<PrerenderFallback />}>
                <Routes>

                  {/* PUBLIC ROUTES */}
                  <Route path="/" element={<Index />} />
                  <Route path="/blog" element={<BlogsPage />} />
                  <Route path="/blog/:slug" element={<BlogsPage />} />
                  <Route path="/blog-preview" element={<BlogPreviewPage />} />
                  <Route path="/thank-you" element={<ThankYou />} />
                  <Route path="/financial-freedom-calculator" element={<PublicRoute><FinancialFreedomCalculator /></PublicRoute>} />
                  <Route path="/real-worth-calculator" element={<PublicRoute signedInTo="/dashboard/real-worth"><RealWorthCalculatorPage /></PublicRoute>} />
                  <Route path="/compass" element={<CompassPage />} />
                  <Route path="/auth" element={<PublicRoute><AuthPage /></PublicRoute>} />
                  <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                  <Route path="/terms" element={<TermsOfUse />} />
                  {/* Removed pages (paid membership, Achievers Club) */}
                  <Route path="/achievers-club" element={<Navigate to="/" replace />} />
                  <Route path="/pricing" element={<Navigate to="/" replace />} />
                  <Route path="/buy-membership" element={<Navigate to="/" replace />} />
                  <Route path="/expert-panel" element={<ExpertPanelPage />} />
                  <Route path="/experts/:handle" element={<ExpertProfilePage />} />
                  <Route path="/events" element={<EventsPage />} />
                  <Route path="/events/:id" element={<EventDetailPage />} />
                  <Route path="/events/:id/confirmation" element={<EventConfirmationPage />} />

                  {/* DASHBOARD ROUTES */}
                  <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>

                    <Route index element={<DashboardHome />} />
                    {/* Removed pages (paid membership, Sprint, Achievers Club) go to the dashboard home */}
                    <Route path="pricing" element={<Navigate to="/dashboard" replace />} />
                    <Route path="buy-membership" element={<Navigate to="/dashboard" replace />} />
                    <Route path="upgrade" element={<Navigate to="/dashboard" replace />} />
                    <Route path="achievers-club" element={<Navigate to="/dashboard" replace />} />
                    <Route path="sprints" element={<Navigate to="/dashboard/know-your-market" replace />} />

                    <Route path="ffr" element={<UnifiedFFRPage />} />
                    <Route path="ffr/checklist" element={<FFRChecklist />} />
                    <Route path="ffr/opportunities" element={<FFROpportunities />} />
                    <Route path="real-worth" element={<DashboardRealWorthPage />} />
                    <Route path="know-your-market" element={<KnowYourMarketPage />} />
                    <Route path="curations" element={<CurationsPage />} />
                    <Route path="footprints" element={<FootprintsPage />} />
                    <Route path="raise" element={<RaisePage />} />
                    <Route path="reflections" element={<ReflectionsPage />} />
                    <Route path="insurance" element={<InsurancePage />} />
                    <Route path="blog" element={<DashboardBlogPage />} />
                    <Route path="blog/:slug" element={<DashboardBlogPage />} />
                    <Route path="learning" element={<LearningHome />} />
                    <Route path="learning/library" element={<LearningLibrary />} />
                    <Route path="learning/series/:seriesId/video/:videoId" element={<LearningPlayer />} />
                    <Route path="learning/series/:id" element={<LearningSeriesDetail />} />
                    <Route path="learning/achievements" element={<LearningAchievements />} />

                    <Route path="events" element={<DashboardEventsPage />} />
                    <Route path="compass" element={<ElevatePage />} />
                    <Route path="calculator" element={<FinancialCalculatorPage />} />
                    <Route path="investment-opportunities" element={<Navigate to="/dashboard" replace />} />
                    <Route path="refer" element={<ReferFriend />} />
                    <Route path="support" element={<SupportPage />} />
                    <Route path="expert-panel" element={<ExpertPanelApplyPage />} />
                    <Route path="my-articles" element={<MyArticlesPage />} />
                    <Route path="my-articles/:id" element={<ArticleEditorPage />} />
                    <Route path="my-profile" element={<MyProfilePage />} />
                    <Route
                      path="panel-applications"
                      element={
                        <RoleProtectedRoute requiredRole="super_admin">
                          <PanelApplicationsPage />
                        </RoleProtectedRoute>
                      }
                    />

                    <Route path="blog-cms" element={<BlogCMSDashboard />} />
                    <Route path="authors" element={<AuthorsDashboard />} />
                    <Route
                      path="market-valuations"
                      element={
                        <RoleProtectedRoute requiredRole="super_admin">
                          <MarketDataPage />
                        </RoleProtectedRoute>
                      }
                    />
                    <Route
                      path="global-faqs"
                      element={
                        <RoleProtectedRoute requiredRole="super_admin">
                          <GlobalFaqsPage />
                        </RoleProtectedRoute>
                      }
                    />
                    <Route
                      path="real-worth-rates"
                      element={
                        <RoleProtectedRoute requiredRole="super_admin">
                          <RealWorthRatesPage />
                        </RoleProtectedRoute>
                      }
                    />
                    <Route
                      path="subscribers"
                      element={
                        <RoleProtectedRoute requiredRole="super_admin">
                          <SubscribersPage />
                        </RoleProtectedRoute>
                      }
                    />
                    <Route path="cta-dashboard" element={<CTADashboardPage />} />
                    <Route path="cta-placements" element={<CTAPlacementPage />} />
                    <Route path="cta-analytics" element={<CTAAnalyticsPage />} />

                    <Route
                      path="bookings"
                      element={
                        <RoleProtectedRoute requiredRole="super_admin">
                          <BookingsDashboard />
                        </RoleProtectedRoute>
                      }
                    />

                  </Route>

                  {/* FALLBACK */}
                  <Route path="*" element={<NotFound />} />

                </Routes>
                </Suspense>
              </BrowserRouter>
            </TooltipProvider>
        </ReferralProvider>
      </AuthProvider>
    </HelmetProvider>
  </QueryClientProvider>
);

export default App;