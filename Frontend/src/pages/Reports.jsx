// src/pages/Reports.jsx

import { useEffect, useState } from "react";
import api from "../api/api";

function Reports() {
  const [reports, setReports] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [generating, setGenerating] =
    useState(false);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const response =
        await api.get("/reports");

      setReports(
        response.data.reports || []
      );
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const generateReport =
    async () => {
      setGenerating(true);

      try {
        const response =
          await api.post(
            "/reports/generate"
          );

        alert(
          "AI Report Generated Successfully!"
        );

        setReports((prev) => [
          response.data,
          ...prev,
        ]);

        fetchReports();
      } catch (error) {
        console.error(error);

        alert(
          error.response?.data
            ?.detail ||
            "Failed to generate report"
        );
      } finally {
        setGenerating(false);
      }
    };

  if (loading) {
    return (
      <div
        style={{
          padding: "30px",
        }}
      >
        Loading reports...
      </div>
    );
  }

  return (
    <div
      style={{
        padding: "30px",
        maxWidth: "1200px",
        margin: "0 auto",
      }}
    >
      {/* HEADER */}

      <div
        style={{
          display: "flex",
          justifyContent:
            "space-between",
          alignItems: "center",
          marginBottom: "25px",
        }}
      >
        <h1>
          🤖 AI Reports
        </h1>

        <button
          onClick={
            generateReport
          }
          disabled={
            generating
          }
          style={{
            padding:
              "12px 20px",
            border: "none",
            borderRadius:
              "8px",
            cursor:
              "pointer",
            background:
              "#2563eb",
            color: "white",
          }}
        >
          {generating
            ? "Generating..."
            : "Generate Report"}
        </button>
      </div>

      {/* EMPTY STATE */}

      {reports.length === 0 && (
        <div
          style={{
            background:
              "white",
            padding: "30px",
            borderRadius:
              "12px",
            textAlign:
              "center",
            boxShadow:
              "0 2px 10px rgba(0,0,0,0.1)",
          }}
        >
          <h3>
            No Reports Yet
          </h3>

          <p>
            Generate your
            first AI report
            to receive
            insights on
            your habits.
          </p>
        </div>
      )}

      {/* REPORT LIST */}

      <div
        style={{
          display: "flex",
          flexDirection:
            "column",
          gap: "20px",
        }}
      >
        {reports.map(
          (report) => (
            <div
              key={
                report.id
              }
              style={{
                background:
                  "white",
                padding:
                  "25px",
                borderRadius:
                  "12px",
                boxShadow:
                  "0 2px 10px rgba(0,0,0,0.1)",
              }}
            >
              <div
                style={{
                  display:
                    "flex",
                  justifyContent:
                    "space-between",
                  marginBottom:
                    "15px",
                }}
              >
                <h3>
                  AI Habit
                  Report
                </h3>

                <span
                  style={{
                    color:
                      "#6b7280",
                  }}
                >
                  {report.created_at
                    ? new Date(
                        report.created_at
                      ).toLocaleString()
                    : ""}
                </span>
              </div>

              <div
                style={{
                  whiteSpace:
                    "pre-wrap",
                  lineHeight:
                    "1.8",
                  color:
                    "#374151",
                }}
              >
                {report.report_text ||
                  report.text ||
                  report.report}
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}

export default Reports;