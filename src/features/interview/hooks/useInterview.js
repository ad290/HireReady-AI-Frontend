import { getAllInterviewReports, generateInterviewReport, getInterviewReportById, generateResumePdf, deleteInterviewReport } from "../services/interview.api"
import { useContext, useEffect } from "react"
import { InterviewContext } from "../interview.context"
import { useParams } from "react-router"


export const useInterview = () => {

    const context = useContext(InterviewContext)
    const { interviewId } = useParams()

    if (!context) {
        throw new Error("useInterview must be used within an InterviewProvider")
    }

    const { loading, setLoading, report, setReport, reports, setReports } = context

    const generateReport = async ({ jobDescription, selfDescription, resumeFile }) => {
        const response = await generateInterviewReport({ jobDescription, selfDescription, resumeFile })
        if (response?.interviewReport) {
            setReport(response.interviewReport)
        }
        return response?.interviewReport ?? null
    }

    const getReportById = async (interviewId) => {
        setLoading(true)
        let response = null
        try {
            response = await getInterviewReportById(interviewId)
            setReport(response.interviewReport)
        } catch (error) {
            console.log(error)
        } finally {
            setLoading(false)
        }
        return response?.interviewReport ?? null
    }

    const getReports = async () => {
        setLoading(true)
        let response = null
        try {
            response = await getAllInterviewReports()
            setReports(response.interviewReports)
        } catch (error) {
            console.log(error)
        } finally {
            setLoading(false)
        }

        return response?.interviewReports ?? []
    }

    const deleteReport = async (id) => {
        await deleteInterviewReport(id)
        setReports(prev => prev.filter(r => r._id !== id))
        if (report?._id === id) {
            setReport(null)
        }
    }

    const getResumePdf = async (interviewReportId) => {
        const label = "[Download Resume]"
        console.group(label)
        console.info("Request", { interviewReportId, url: `${window.location.origin} → POST /api/interview/resume/pdf/${interviewReportId}` })
        const startedAt = performance.now()
        setLoading(true)

        try {
            const blob = await generateResumePdf({ interviewReportId })
            const elapsedMs = Math.round(performance.now() - startedAt)

            console.info("PDF received", {
                elapsedMs,
                sizeBytes: blob?.size,
                type: blob?.type,
            })

            const objectUrl = window.URL.createObjectURL(blob instanceof Blob ? blob : new Blob([ blob ], { type: "application/pdf" }))
            const link = document.createElement("a")
            link.href = objectUrl
            link.setAttribute("download", `resume_${interviewReportId}.pdf`)
            document.body.appendChild(link)
            link.click()
            link.remove()
            window.URL.revokeObjectURL(objectUrl)

            console.info("Download triggered in browser")
            console.groupEnd()
            return { success: true }
        } catch (error) {
            const elapsedMs = Math.round(performance.now() - startedAt)
            console.error("Download failed", {
                elapsedMs,
                message: error?.message,
                code: error?.code,
                status: error?.status,
                rawBody: error?.rawBody,
                stack: error?.stack,
                isAxiosError: error?.isAxiosError,
                responseStatus: error?.response?.status,
                responseData: error?.response?.data,
            })
            console.groupEnd()
            return {
                success: false,
                error: error?.message || "Failed to download resume PDF",
                status: error?.status ?? error?.response?.status,
                rawBody: error?.rawBody,
            }
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        if (interviewId) {
            getReportById(interviewId)
        } else {
            getReports()
        }
    }, [ interviewId ])

    return { loading, report, reports, generateReport, getReportById, getReports, getResumePdf, deleteReport }

}