import { Suspense, lazy } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'
import { ThemeProvider, useTheme } from '@/contexts/ThemeContext'
import { SiteSettingsProvider } from '@/contexts/SiteSettingsContext'
import { AuthProvider } from '@/contexts/AuthContext'
import { PublicLayout } from '@/layouts/PublicLayout'
import { ProtectedAdminRoute } from '@/routes/ProtectedAdminRoute'
import { PageLoader } from '@/components/common/StateViews'
import { HomePage } from '@/pages/home/HomePage'

// Route-level code splitting for secondary and heavy admin/editor routes
const ProjectsPage = lazy(() =>
  import('@/pages/projects/ProjectsPage').then((m) => ({ default: m.ProjectsPage })),
)
const ProjectDetailPage = lazy(() =>
  import('@/pages/projects/ProjectDetailPage').then((m) => ({ default: m.ProjectDetailPage })),
)
const ServicesPage = lazy(() =>
  import('@/pages/services/ServicesPage').then((m) => ({ default: m.ServicesPage })),
)
const AboutPage = lazy(() =>
  import('@/pages/about/AboutPage').then((m) => ({ default: m.AboutPage })),
)
const BlogPage = lazy(() =>
  import('@/pages/blog/BlogPage').then((m) => ({ default: m.BlogPage })),
)
const BlogDetailPage = lazy(() =>
  import('@/pages/blog/BlogDetailPage').then((m) => ({ default: m.BlogDetailPage })),
)
const ContactPage = lazy(() =>
  import('@/pages/contact/ContactPage').then((m) => ({ default: m.ContactPage })),
)
const NotFoundPage = lazy(() =>
  import('@/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
)

const AdminLayout = lazy(() =>
  import('@/layouts/AdminLayout').then((m) => ({ default: m.AdminLayout })),
)
const AdminLoginPage = lazy(() =>
  import('@/pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage })),
)
const AdminResetPasswordPage = lazy(() =>
  import('@/pages/admin/AdminResetPasswordPage').then((m) => ({
    default: m.AdminResetPasswordPage,
  })),
)
const AdminDashboardPage = lazy(() =>
  import('@/pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })),
)
const AdminProjectsPage = lazy(() =>
  import('@/pages/admin/AdminProjectsPage').then((m) => ({ default: m.AdminProjectsPage })),
)
const AdminProjectEditorPage = lazy(() =>
  import('@/pages/admin/AdminProjectEditorPage').then((m) => ({
    default: m.AdminProjectEditorPage,
  })),
)
const AdminBlogPage = lazy(() =>
  import('@/pages/admin/AdminBlogPage').then((m) => ({ default: m.AdminBlogPage })),
)
const AdminBlogEditorPage = lazy(() =>
  import('@/pages/admin/AdminBlogEditorPage').then((m) => ({ default: m.AdminBlogEditorPage })),
)
const AdminServicesPage = lazy(() =>
  import('@/pages/admin/AdminServicesPage').then((m) => ({ default: m.AdminServicesPage })),
)
const AdminMessagesPage = lazy(() =>
  import('@/pages/admin/AdminMessagesPage').then((m) => ({ default: m.AdminMessagesPage })),
)
const AdminSettingsPage = lazy(() =>
  import('@/pages/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage })),
)

function ThemedToaster() {
  const { resolvedTheme } = useTheme()
  return (
    <Toaster
      theme={resolvedTheme}
      position="bottom-right"
      richColors
      closeButton
    />
  )
}

export function App() {
  return (
    <ThemeProvider>
      <SiteSettingsProvider>
        <AuthProvider>
          <BrowserRouter>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                {/* Public Routes */}
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/projects" element={<ProjectsPage />} />
                  <Route path="/projects/:slug" element={<ProjectDetailPage />} />
                  <Route path="/services" element={<ServicesPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/blog" element={<BlogPage />} />
                  <Route path="/blog/:slug" element={<BlogDetailPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>

                {/* Admin Auth Routes */}
                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route path="/admin/reset-password" element={<AdminResetPasswordPage />} />

                {/* Protected Admin Routes */}
                <Route element={<ProtectedAdminRoute />}>
                  <Route path="/admin" element={<AdminLayout />}>
                    <Route index element={<AdminDashboardPage />} />
                    <Route path="projects" element={<AdminProjectsPage />} />
                    <Route path="projects/:id" element={<AdminProjectEditorPage />} />
                    <Route path="blog" element={<AdminBlogPage />} />
                    <Route path="blog/:id" element={<AdminBlogEditorPage />} />
                    <Route path="services" element={<AdminServicesPage />} />
                    <Route path="messages" element={<AdminMessagesPage />} />
                    <Route path="settings" element={<AdminSettingsPage />} />
                  </Route>
                </Route>
              </Routes>
            </Suspense>
            <ThemedToaster />
          </BrowserRouter>
        </AuthProvider>
      </SiteSettingsProvider>
    </ThemeProvider>
  )
}

export default App
