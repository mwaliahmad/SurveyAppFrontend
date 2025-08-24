"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import {
  ChevronLeft,
  ChevronRight,
  LogOut,
  User,
  FileText,
  CheckCircle,
  Clock,
} from "lucide-react";
import api from "@/lib/api";
import { Progress, Question } from "@/types";

export default function SurveyQuestionPage() {
  const [question, setQuestion] = useState<Question | null>(null);
  const [response, setResponse] = useState("");
  const [saving, setSaving] = useState(false);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { user, logout } = useAuth();
  const router = useRouter();
  const params = useParams();
  const questionOrder = parseInt(params.questionOrder as string);

  const fetchProgress = async () => {
    try {
      const response = await api.get("/responses/progress");
      setProgress(response.data);
    } catch (err) {
      setError("Failed to load progress data.");
    }
  };

  const fetchQuestion = async () => {
    setLoading(true);
    setError("");
    try {
      // Fetch question
      const questionResponse = await api.get(`/questions/${questionOrder}`);
      if (!questionResponse.data) {
        throw new Error("Question data not found.");
      }
      setQuestion(questionResponse.data);

      // Fetch progress and existing response separately
      try {
        const progressResponse = await api.get("/responses/progress");
        if (
          progressResponse.data &&
          Array.isArray(progressResponse.data.responses)
        ) {
          const existingResponse = progressResponse.data.responses.find(
            (r: any) => r.question?.order === questionOrder
          );
          setResponse(existingResponse ? existingResponse.response : "");
        } else {
          console.warn(
            "Progress response does not contain a valid responses array:",
            progressResponse.data
          );
          setResponse(""); // Default to empty response
        }
      } catch (progressErr) {
        console.error("Failed to load existing response:", progressErr);
        setResponse(""); // Default to empty response if progress fetch fails
      }
    } catch (err) {
      console.error("Failed to load question:", err);
      setError("Failed to load question. Please try again.");
      setQuestion(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isNaN(questionOrder) || questionOrder < 1) {
      setError("Invalid question order.");
      setLoading(false);
      return;
    }
    fetchQuestion();
    fetchProgress();
  }, [questionOrder]);

  const saveResponse = async () => {
    if (!question) return;
    setSaving(true);
    setError("");
    try {
      await api.post("/responses", {
        questionId: question.id,
        response,
      });
      await fetchProgress();
    } catch (err) {
      setError("Failed to save response.");
    } finally {
      setSaving(false);
    }
  };

  const handleNext = async () => {
    if (question?.required && response.trim() === "") {
      setError("This question is required.");
      return;
    }

    await saveResponse();
    if (progress && questionOrder < progress.totalQuestions) {
      router.push(`/survey/${questionOrder + 1}`);
    } else {
      router.push("/dashboard/review");
    }
  };

  const handlePrevious = () => {
    if (questionOrder > 1) {
      router.push(`/survey/${questionOrder - 1}`);
    }
  };

  const renderInput = () => {
    if (!question) return null;
    let options: string[] = [];

    try {
      if (typeof question.options === "string") {
        options = JSON.parse(question.options);
      } else if (Array.isArray(question.options)) {
        options = question.options;
      } else if (question.options && Array.isArray(question.options.options)) {
        options = question.options.options;
      }
    } catch (e) {
      console.error("Failed to parse question.options:", e);
      options = [];
    }

    switch (question.inputType) {
      case "text":
      case "email":
      case "number":
        return (
          <input
            type={question.inputType}
            value={response}
            onChange={(e) => setResponse(e.target.value)}
            disabled={saving}
            className="text-black mt-2 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
            placeholder={`Enter your ${question.inputType}`}
          />
        );
      case "select":
        return (
          <select
            value={response}
            onChange={(e) => setResponse(e.target.value)}
            disabled={saving}
            className="text-black mt-2 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
          >
            <option value="">Select an option</option>
            {options.map((opt, idx) => (
              <option key={idx} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        );
      case "radio":
        return (
          <div className="mt-2 space-y-3">
            {options.map((opt, idx) => (
              <label
                key={idx}
                className="flex items-center space-x-2 text-sm text-gray-700"
              >
                <input
                  type="radio"
                  name="response"
                  value={opt}
                  checked={response === opt}
                  onChange={(e) => setResponse(e.target.value)}
                  disabled={saving}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                />
                <span>{opt}</span>
              </label>
            ))}
          </div>
        );
      case "checkbox":
        return (
          <div className="mt-2 space-y-3">
            {options.map((opt, idx) => (
              <div key={idx} className="flex items-center">
                <input
                  type="checkbox"
                  id={`option-${idx}`}
                  name="response"
                  value={opt}
                  checked={response.split(", ").includes(opt)}
                  onChange={(e) => {
                    const selectedOptions = response
                      ? response.split(", ")
                      : [];
                    if (e.target.checked) {
                      selectedOptions.push(opt);
                    } else {
                      const index = selectedOptions.indexOf(opt);
                      if (index > -1) {
                        selectedOptions.splice(index, 1);
                      }
                    }
                    setResponse(selectedOptions.join(", "));
                  }}
                  disabled={saving}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                />
                <label
                  htmlFor={`option-${idx}`}
                  className="ml-2 block text-sm text-gray-700"
                >
                  {opt}
                </label>
              </div>
            ))}
          </div>
        );
      default:
        return (
          <input
            type="text"
            value={response}
            onChange={(e) => setResponse(e.target.value)}
            disabled={saving}
            className="mt-2 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
            placeholder="Enter your response"
          />
        );
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100">
        <div className="text-gray-600">Loading question...</div>
      </div>
    );
  }

  if (!question) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100">
        <div className="text-gray-600">Question not found.</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-3xl mx-auto">
        <header className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-800">Survey</h1>
          <div className="flex items-center space-x-4">
            {user && (
              <div className="flex items-center space-x-2">
                <User className="h-4 w-4 text-gray-500" />
                <span className="text-gray-700">{user.fullName}</span>
              </div>
            )}
            <button
              onClick={() => {
                logout();
                router.push("/auth/login");
              }}
              className="flex items-center space-x-2 rounded-md bg-red-600 px-4 py-2 text-white hover:bg-red-700 transition-all duration-200"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
        </header>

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
                      (progress.answeredQuestions / progress.totalQuestions) *
                      100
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
                  Pending:{" "}
                  {progress.totalQuestions - progress.answeredQuestions}
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="rounded-xl bg-white p-6 shadow-lg transition-all duration-300 hover:shadow-xl">
          <h2 className="text-xl font-semibold text-gray-700 mb-4">
            Question {questionOrder}: {question.title}{" "}
            {question.required && <span className="text-red-500">*</span>}
          </h2>
          {renderInput()}
          {error && (
            <div className="mt-2 rounded-md bg-red-100 p-2 text-sm text-red-700">
              {error}
            </div>
          )}
          <div className="mt-6 flex justify-between">
            <button
              onClick={handlePrevious}
              disabled={questionOrder === 1 || saving}
              className={`flex items-center space-x-2 rounded-md px-4 py-2 shadow transition-all duration-200 ${
                questionOrder === 1 || saving
                  ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                  : "bg-blue-600 text-white hover:bg-blue-700"
              }`}
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Previous</span>
            </button>
            <button
              onClick={handleNext}
              disabled={saving}
              className={`flex items-center space-x-2 rounded-md px-4 py-2 shadow transition-all duration-200 ${
                saving
                  ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                  : "bg-blue-600 text-white hover:bg-blue-700"
              }`}
            >
              <span>
                {questionOrder === (progress?.totalQuestions || 0)
                  ? "Finish"
                  : "Next"}
              </span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
