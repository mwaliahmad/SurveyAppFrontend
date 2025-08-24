"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Download,
  Edit,
  Calendar,
  User,
  FileText,
  CheckCircle,
  AlertCircle,
  Search,
  Filter,
} from "lucide-react";
import api from "@/lib/api";
import { UserResponse } from "@/types";
import { useAuth } from "@/lib/auth-context";

export default function ReviewResponsePage() {
  const [responses, setResponses] = useState<UserResponse[]>([]);
  const [filteredResponses, setFilteredResponses] = useState<UserResponse[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [exportSuccess, setExportSuccess] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");

  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    fetchResponses();
  }, []);

  useEffect(() => {
    filterResponses();
  }, [responses, searchTerm, filterType]);

  const fetchResponses = async () => {
    try {
      const response = await api.get("/responses");
      const fetchedResponses: UserResponse[] = response.data.map(
        (item: any) => ({
          ...item,
          question: item.Question, // Map the API response structure
        })
      );

      console.log("Fetched responses:", fetchedResponses);

      const invalidResponses = fetchedResponses.filter((r) => !r.question);
      if (invalidResponses.length > 0) {
        console.warn("Responses with missing question:", invalidResponses);
        setError(
          `${invalidResponses.length} response(s) are missing question data. Contact support if this persists.`
        );
      }
      setResponses(fetchedResponses);
    } catch (error: any) {
      setError("Failed to load responses.");
    } finally {
      setLoading(false);
    }
  };

  const filterResponses = () => {
    let filtered = responses;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (response) =>
          response.question?.title
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          response.response.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Type filter
    if (filterType !== "all") {
      filtered = filtered.filter(
        (response) => response.question?.inputType === filterType
      );
    }

    setFilteredResponses(filtered);
  };

  const handleBackToDashboard = () => {
    router.push("/dashboard");
  };

  const handleEditResponse = (questionOrder?: number) => {
    if (questionOrder == null) {
      setError("Cannot edit response: Question order is missing.");
      return;
    }
    router.push(`/survey/${questionOrder}`);
  };

  const handleExportResponse = () => {
    const csvContent = [
      ["Question", "Response", "Input Type", "Date"],
      ...responses.map((r) => [
        r.question?.title ?? "N/A",
        r.response,
        r.question?.inputType ?? "N/A",
        new Date(r.createdAt).toLocaleDateString(),
      ]),
    ]
      .map((row) => row.map((field) => `"${field}"`).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");

    a.href = url;
    a.download = `survey-responses-${user?.fullName
      ?.replace(/\s+/g, "-")
      .toLowerCase()}-${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);

    setExportSuccess(true);
    setTimeout(() => setExportSuccess(false), 3000);
  };

  const getInputTypeIcon = (inputType: string) => {
    switch (inputType) {
      case "text":
      case "email":
        return <FileText className="h-4 w-4 text-blue-500" />;
      case "number":
        return <span className="text-green-500 font-bold">#</span>;
      case "radio":
        return (
          <div className="h-3 w-3 rounded-full border-2 border-purple-500" />
        );
      case "select":
        return <div className="h-3 w-3 bg-orange-500 transform rotate-45" />;
      default:
        return <FileText className="h-4 w-4 text-gray-500" />;
    }
  };

  const getInputTypeColor = (inputType: string) => {
    switch (inputType) {
      case "text":
      case "email":
        return "bg-blue-100 text-blue-800";
      case "number":
        return "bg-green-100 text-green-800";
      case "radio":
        return "bg-purple-100 text-purple-800";
      case "select":
        return "bg-orange-100 text-orange-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <div className="text-gray-600 font-medium">
            Loading your responses...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4">
            <button
              onClick={handleBackToDashboard}
              className="flex items-center space-x-2 rounded-lg bg-white px-4 py-2 text-gray-700 shadow-sm border hover:bg-gray-50 transition-all duration-200"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Dashboard</span>
            </button>
            <div className="h-6 w-px bg-gray-300" />
            <h1 className="text-3xl font-bold text-gray-800">
              Survey Responses
            </h1>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-lg p-4 shadow-sm border">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <FileText className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Responses</p>
                <p className="text-2xl font-bold text-gray-900">
                  {responses.length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg p-4 shadow-sm border">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Completion Rate</p>
                <p className="text-2xl font-bold text-gray-900">
                  {responses.length > 0
                    ? Math.round(
                        (responses.filter((r) => r.response.trim()).length /
                          responses.length) *
                          100
                      )
                    : 0}
                  %
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg p-4 shadow-sm border">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Calendar className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Last Updated</p>
                <p className="text-2xl font-bold text-gray-900">
                  {responses.length > 0
                    ? new Date(
                        Math.max(
                          ...responses.map((r) =>
                            new Date(r.updatedAt).getTime()
                          )
                        )
                      ).toLocaleDateString()
                    : "N/A"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="mb-6 rounded-lg bg-red-50 p-4 border border-red-200">
          <div className="flex items-center space-x-2">
            <AlertCircle className="h-5 w-5 text-red-500" />
            <div className="text-sm text-red-700">{error}</div>
          </div>
        </div>
      )}

      {exportSuccess && (
        <div className="mb-6 rounded-lg bg-green-50 p-4 border border-green-200">
          <div className="flex items-center space-x-2">
            <CheckCircle className="h-5 w-5 text-green-500" />
            <div className="text-sm text-green-700">
              Responses exported successfully!
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="bg-white rounded-xl shadow-lg border overflow-hidden">
        {responses.length === 0 ? (
          <div className="p-12 text-center">
            <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              No Responses Yet
            </h3>
            <p className="text-gray-500 mb-6">
              Start taking surveys to see your responses here.
            </p>
            <button
              onClick={handleBackToDashboard}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Go to Dashboard
            </button>
          </div>
        ) : (
          <>
            {/* Controls */}
            <div className="p-6 border-b bg-gray-50">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
                <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
                  {/* Search */}
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search responses..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  {/* Filter */}
                  <div className="relative">
                    <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <select
                      value={filterType}
                      onChange={(e) => setFilterType(e.target.value)}
                      className="pl-10 pr-8 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white"
                    >
                      <option value="all">All Types</option>
                      <option value="text">Text</option>
                      <option value="email">Email</option>
                      <option value="number">Number</option>
                      <option value="radio">Radio</option>
                      <option value="select">Select</option>
                    </select>
                  </div>

                  <div className="text-sm text-gray-500">
                    Showing {filteredResponses.length} of {responses.length}{" "}
                    responses
                  </div>
                </div>

                <button
                  onClick={handleExportResponse}
                  className="flex items-center space-x-2 rounded-lg bg-green-600 px-4 py-2 text-white hover:bg-green-700 transition-all duration-200 shadow-sm"
                >
                  <Download className="h-4 w-4" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            {/* Responses List */}
            <div className="divide-y divide-gray-200">
              {filteredResponses.length === 0 ? (
                <div className="p-8 text-center">
                  <Search className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">
                    No responses match your search criteria.
                  </p>
                </div>
              ) : (
                filteredResponses.map((response, index) => (
                  <div
                    key={response.id || index}
                    className="p-6 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        {/* Question Header */}
                        <div className="flex items-center space-x-3 mb-3">
                          {getInputTypeIcon(
                            response.question?.inputType || "text"
                          )}
                          <div className="flex-1 min-w-0">
                            <h3 className="text-lg font-medium text-gray-900 truncate">
                              {response.question?.title ?? "N/A"}
                            </h3>
                            {response.question?.description && (
                              <p className="text-sm text-gray-500 mt-1">
                                {response.question.description}
                              </p>
                            )}
                          </div>
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getInputTypeColor(
                              response.question?.inputType || "text"
                            )}`}
                          >
                            {response.question?.inputType || "text"}
                          </span>
                        </div>

                        {/* Response */}
                        <div className="bg-gray-50 rounded-lg p-4 mb-3">
                          <div className="flex items-start space-x-2">
                            <User className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                              <p className="text-gray-900 font-medium break-words">
                                {response.response || (
                                  <span className="text-gray-400 italic">
                                    No response
                                  </span>
                                )}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Metadata */}
                        <div className="flex items-center justify-between text-sm text-gray-500">
                          <div className="flex items-center space-x-4">
                            <span className="flex items-center space-x-1">
                              <Calendar className="h-4 w-4" />
                              <span>
                                Submitted{" "}
                                {new Date(
                                  response.createdAt
                                ).toLocaleDateString()}
                              </span>
                            </span>
                            {response.createdAt !== response.updatedAt && (
                              <span className="text-blue-600">
                                • Updated{" "}
                                {new Date(
                                  response.updatedAt
                                ).toLocaleDateString()}
                              </span>
                            )}
                          </div>

                          {response.question?.order != null ? (
                            <button
                              onClick={() =>
                                handleEditResponse(response.question.order)
                              }
                              className="flex items-center space-x-1 text-blue-600 hover:text-blue-800 hover:bg-blue-50 px-2 py-1 rounded transition-colors"
                            >
                              <Edit className="h-4 w-4" />
                              <span>Edit</span>
                            </button>
                          ) : (
                            <span className="text-gray-400 px-2 py-1">
                              Edit Unavailable
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
