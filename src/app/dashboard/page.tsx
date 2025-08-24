"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { LogOut, User, FileText, CheckCircle, Clock, Play } from "lucide-react";
import api from "@/lib/api";
import { Progress as ProgressType } from "@/types";

export default function DashboardPage() {
  const [progress, setProgress] = useState<ProgressType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { user, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    fetchProgress();
  }, []);

  const fetchProgress = async () => {
    try {
      const response = await api.get("/responses/progress");
      setProgress(response.data);
    } catch (err) {
      setError("Failed to load progress data.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push("/auth/login");
  };

  const handleStartSurvey = () => {
    router.push("/survey/1");
  };

  const handleContinueSurvey = () => {
    if (progress) {
      const nextQuestion = progress.answeredQuestions + 1;
      router.push(`/survey/${nextQuestion}`);
    }
  };

  const handleViewResponses = () => {
    router.push("/dashboard/review");
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  const isCompleted =
    progress && progress.answeredQuestions === progress.totalQuestions;
  const hasStarted = progress && progress.answeredQuestions > 0;

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
        <button
          onClick={handleLogout}
          className="flex items-center space-x-2 rounded-md bg-red-600 px-4 py-2 text-white hover:bg-red-700 transition-all duration-200"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </header>

      {user && (
        <div className="mb-6 rounded-xl bg-white p-6 shadow-lg transition-all duration-300 hover:shadow-xl">
          <h2 className="text-xl font-semibold text-gray-700 mb-2">
            Welcome, {user.fullName}!
          </h2>
          <p className="text-gray-600">Email: {user.email}</p>
        </div>
      )}

      {error && (
        <div className="mb-4 rounded-md bg-red-100 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {progress && (
        <div className="mb-6 rounded-xl bg-white p-6 shadow-lg transition-all duration-300 hover:shadow-xl">
          <h2 className="text-xl font-semibold text-gray-700 mb-4">
            Your Survey Progress
          </h2>
          <div className="mb-4">
            <div className="h-2 w-full rounded-full bg-gray-200">
              <div
                className="h-2 rounded-full bg-blue-600 transition-all duration-300"
                style={{
                  width: `${
                    (progress.answeredQuestions / progress.totalQuestions) * 100
                  }%`,
                }}
              />
            </div>
            <p className="mt-2 text-sm text-gray-600">
              {Math.round(
                (progress.answeredQuestions / progress.totalQuestions) * 100
              )}
              % Complete
            </p>
          </div>
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2">
              <FileText className="text-blue-500" />
              <span className="text-gray-700">
                Total Questions: {progress.totalQuestions}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="text-green-500" />
              <span className="text-gray-700">
                Answered: {progress.answeredQuestions}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <Clock className="text-yellow-500" />
              <span className="text-gray-700">
                Pending: {progress.totalQuestions - progress.answeredQuestions}
              </span>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {!hasStarted && (
          <button
            onClick={handleStartSurvey}
            className="flex w-full items-center justify-center space-x-2 rounded-md bg-blue-600 py-3 px-4 text-white shadow hover:bg-blue-700 transition-all duration-200"
          >
            <Play className="h-4 w-4" />
            <span>Start Survey</span>
          </button>
        )}
        {hasStarted && !isCompleted && (
          <button
            onClick={handleContinueSurvey}
            className="flex w-full items-center justify-center space-x-2 rounded-md bg-yellow-500 py-3 px-4 text-white shadow hover:bg-yellow-600 transition-all duration-200"
          >
            <Play className="h-4 w-4" />
            <span>Continue Survey</span>
          </button>
        )}
        {isCompleted && (
          <button
            onClick={handleViewResponses}
            className="flex w-full items-center justify-center space-x-2 rounded-md bg-green-600 py-3 px-4 text-white shadow hover:bg-green-700 transition-all duration-200"
          >
            <User className="h-4 w-4" />
            <span>View Responses</span>
          </button>
        )}
      </div>
    </div>
  );
}
