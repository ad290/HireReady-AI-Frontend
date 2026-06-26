import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:3000",
    withCredentials: true,
})


/**
 * @description Service to generate interview report based on user self description, resume and job description.
 */
export const generateInterviewReport = async ({ jobDescription, selfDescription, resumeFile }) => {

    const formData = new FormData()
    formData.append("jobDescription", jobDescription)
    formData.append("selfDescription", selfDescription)
    if (resumeFile) {
        formData.append("resume", resumeFile)
    }

    const response = await api.post("/api/interview/", formData, {
        headers: {
            "Content-Type": "multipart/form-data"
        }
    })

    return response.data

}


/**
 * @description Service to get interview report by interviewId.
 */
export const getInterviewReportById = async (interviewId) => {
    const response = await api.get(`/api/interview/report/${interviewId}`)

    return response.data
}


/**
 * @description Service to get all interview reports of logged in user.
 */
export const getAllInterviewReports = async () => {
    const response = await api.get("/api/interview/")

    return response.data
}


/**
 * @description Service to delete an interview report by id.
 */
export const deleteInterviewReport = async (interviewId) => {
    const response = await api.delete(`/api/interview/report/${interviewId}`)

    return response.data
}


/**
 * Read a Blob as UTF-8 text (axios error bodies when responseType is "blob").
 */
async function blobToText(blob) {
    if (typeof blob?.text === "function") {
        return blob.text()
    }
    return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result)
        reader.onerror = () => reject(reader.error)
        reader.readAsText(blob)
    })
}

/**
 * @description Service to generate resume pdf based on user self description, resume content and job description.
 */
export const generateResumePdf = async ({ interviewReportId }) => {
    const url = `/api/interview/resume/pdf/${interviewReportId}`

    try {
        const response = await api.post(url, null, {
            responseType: "blob"
        })

        const contentType = (response.headers["content-type"] || "").toLowerCase()

        if (!contentType.includes("application/pdf")) {
            const raw = await blobToText(response.data)
            let message = raw
            try {
                const json = JSON.parse(raw)
                message = json.message || raw
            } catch {
                /* keep raw */
            }
            const err = new Error(message || `Expected PDF but server returned: ${contentType || "unknown type"}`)
            err.code = "INVALID_PDF_RESPONSE"
            err.status = response.status
            err.contentType = contentType
            err.rawBody = raw
            throw err
        }

        return response.data
    } catch (err) {
        if (axios.isAxiosError(err) && err.response?.data instanceof Blob) {
            const raw = await blobToText(err.response.data)
            let message = raw
            try {
                const json = JSON.parse(raw)
                message = json.message || raw
            } catch {
                /* keep raw */
            }
            const httpErr = new Error(message || `Request failed with status ${err.response.status}`)
            httpErr.status = err.response.status
            httpErr.rawBody = raw
            httpErr.code = "RESUME_PDF_HTTP_ERROR"
            throw httpErr
        }
        throw err
    }
}