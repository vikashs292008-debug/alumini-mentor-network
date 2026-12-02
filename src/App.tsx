import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ThemeProvider } from './context/ThemeContext';
import { AppShell } from './components/layout/AppShell';
import { Footer } from './components/layout/Footer';
import { ProtectedRoute } from './components/auth/ProtectedRoute';

import { LandingPage } from './pages/LandingPage';
import { AboutPage } from './pages/AboutPage';
import { FeedPage } from './pages/FeedPage';
import { MentorDirectoryPage } from './pages/MentorDirectoryPage';
import { MentorDetailPage } from './pages/MentorDetailPage';
import { OpportunitiesPage } from './pages/OpportunitiesPage';
import { EventsPage } from './pages/EventsPage';
import { MessagesPage } from './pages/MessagesPage';
import { StudentDashboard } from './pages/student/StudentDashboard';
import { MentorDashboard } from './pages/mentor/MentorDashboard';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import { LoginPage } from './pages/auth/LoginPage';
import { SignupPage } from './pages/auth/SignupPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { UnauthorizedPage } from './pages/UnauthorizedPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { ResumeReviewPage } from './pages/ResumeReviewPage';
import { InterviewPrepPage } from './pages/InterviewPrepPage';
import { ReferralDeskPage } from './pages/ReferralDeskPage';
import { ProjectsShowcasePage } from './pages/ProjectsShowcasePage';
import { ConsultationRoomPage } from './pages/ConsultationRoomPage';
import { AlumniUniversePage } from './pages/AlumniUniversePage';
import { ConnectionGalaxyPage } from './pages/ConnectionGalaxyPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { CareerPassportPage } from './pages/CareerPassportPage';
import { StartupsPage } from './pages/StartupsPage';
import { AnonymousDoubtsPage } from './pages/AnonymousDoubtsPage';
import { DiscussionRoomsPage } from './pages/DiscussionRoomsPage';
import { SkillExchangePage } from './pages/SkillExchangePage';
import { AlumniStoriesPage } from './pages/AlumniStoriesPage';
import { CampusSquadsPage } from './pages/CampusSquadsPage';
import { PlacementDrivesPage } from './pages/PlacementDrivesPage';
import { FeaturesPage } from './pages/FeaturesPage';
import { MyNetworkPage } from './pages/MyNetworkPage';
import { JobsPage } from './pages/JobsPage';
import { PublicProfilePage } from './pages/PublicProfilePage';
import { CompaniesPage } from './pages/CompaniesPage';
import { NotificationsPage } from './pages/NotificationsPage';

import { FocusModePage } from './pages/productivity/FocusModePage';
import { TaskManagerPage } from './pages/productivity/TaskManagerPage';
import { GoalsTrackerPage } from './pages/productivity/GoalsTrackerPage';
import { HabitsTrackerPage } from './pages/productivity/HabitsTrackerPage';
import { KnowledgeVaultPage } from './pages/productivity/KnowledgeVaultPage';
import { DailyPlannerPage } from './pages/productivity/DailyPlannerPage';
import { SmartCalendarPage } from './pages/productivity/SmartCalendarPage';
import { CareerRoadmapPage } from './pages/productivity/CareerRoadmapPage';
import { AICareerCopilot } from './components/ai/AICareerCopilot';

export function App() {
  const guard = (el: React.ReactNode) => <ProtectedRoute>{el}</ProtectedRoute>;
  const studentGuard = (el: React.ReactNode) => <ProtectedRoute allowedRoles={['student']}>{el}</ProtectedRoute>;

  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <Router>
            <AppShell>
              <main className="flex-1">
              <Routes>
                {/* Cinematic 3D Alumni Universe Landing & Public Info Pages */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/landing" element={<LandingPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/features" element={<FeaturesPage />} />

                {/* Shared Authenticated Network, Events & Mentorship Routes */}
                <Route path="/universe" element={guard(<AlumniUniversePage />)} />
                <Route path="/galaxy" element={guard(<ConnectionGalaxyPage />)} />
                <Route path="/passport" element={guard(<CareerPassportPage />)} />
                <Route path="/startups" element={guard(<StartupsPage />)} />
                <Route path="/doubts" element={guard(<AnonymousDoubtsPage />)} />
                <Route path="/rooms" element={guard(<DiscussionRoomsPage />)} />
                <Route path="/skill-exchange" element={guard(<SkillExchangePage />)} />
                <Route path="/stories" element={guard(<AlumniStoriesPage />)} />
                <Route path="/drives" element={guard(<PlacementDrivesPage />)} />
                <Route path="/feed" element={guard(<FeedPage />)} />
                <Route path="/network" element={guard(<MyNetworkPage />)} />
                <Route path="/jobs" element={guard(<JobsPage />)} />
                <Route path="/in/:id" element={guard(<PublicProfilePage />)} />
                <Route path="/profile/:id" element={guard(<PublicProfilePage />)} />
                <Route path="/companies" element={guard(<CompaniesPage />)} />
                <Route path="/notifications" element={guard(<NotificationsPage />)} />
                <Route path="/mentors" element={guard(<MentorDirectoryPage />)} />
                <Route path="/mentors/:id" element={guard(<MentorDetailPage />)} />
                <Route path="/opportunities" element={guard(<OpportunitiesPage />)} />
                <Route path="/events" element={guard(<EventsPage />)} />
                <Route path="/analytics" element={guard(<AnalyticsPage />)} />
                <Route path="/referrals" element={guard(<ReferralDeskPage />)} />
                <Route path="/projects" element={guard(<ProjectsShowcasePage />)} />
                <Route path="/consultation-room" element={guard(<ConsultationRoomPage />)} />

                {/* Student-Only Study, Career Prep & Productivity 2.0 Routes */}
                <Route path="/tasks" element={studentGuard(<TaskManagerPage />)} />
                <Route path="/focus" element={studentGuard(<FocusModePage />)} />
                <Route path="/goals" element={studentGuard(<GoalsTrackerPage />)} />
                <Route path="/habits" element={studentGuard(<HabitsTrackerPage />)} />
                <Route path="/vault" element={studentGuard(<KnowledgeVaultPage />)} />
                <Route path="/planner" element={studentGuard(<DailyPlannerPage />)} />
                <Route path="/calendar" element={studentGuard(<SmartCalendarPage />)} />
                <Route path="/roadmap" element={studentGuard(<CareerRoadmapPage />)} />
                <Route path="/resume-review" element={studentGuard(<ResumeReviewPage />)} />
                <Route path="/interview-prep" element={studentGuard(<InterviewPrepPage />)} />
                <Route path="/onboarding" element={studentGuard(<OnboardingPage />)} />
                <Route path="/squads" element={studentGuard(<CampusSquadsPage />)} />

              {/* Authentication Pages */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />

              {/* Student Protected Routes */}
              <Route
                path="/student/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['student', 'admin']}>
                    <StudentDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/profile"
                element={
                  <ProtectedRoute allowedRoles={['student', 'admin']}>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/messages"
                element={
                  <ProtectedRoute allowedRoles={['student', 'admin']}>
                    <MessagesPage />
                  </ProtectedRoute>
                }
              />

              {/* Mentor Protected Routes */}
              <Route
                path="/mentor/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['mentor', 'admin']}>
                    <MentorDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/mentor/profile"
                element={
                  <ProtectedRoute allowedRoles={['mentor', 'admin']}>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/mentor/messages"
                element={
                  <ProtectedRoute allowedRoles={['mentor', 'admin']}>
                    <MessagesPage />
                  </ProtectedRoute>
                }
              />

              {/* Administrator Protected Routes */}
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />

              {/* General Settings */}
              <Route path="/settings" element={guard(<SettingsPage />)} />

              {/* Error and Not Found Pages */}
              <Route path="/403" element={<UnauthorizedPage />} />
              <Route path="/404" element={<NotFoundPage />} />
              <Route path="*" element={<NotFoundPage />} />
              </Routes>
              </main>
              <Footer />
            </AppShell>
            <AICareerCopilot />
          </Router>
      </ToastProvider>
    </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
