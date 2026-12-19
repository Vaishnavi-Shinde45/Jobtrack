
const API_URL = "http://localhost:8080/api/jobs";

// Common API request handler
async function request(url, options = {}) {

    const response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...options.headers
        }
    });

    if (!response.ok) {
        const errorText = await response.text();

        throw new Error(
            errorText || `Request failed: ${response.status}`
        );
    }

    // DELETE returns 204 No Content
    if (response.status === 204) {
        return null;
    }

    return response.json();
}

// Get all jobs
export const getAllJobs = () => {
    return request(API_URL);
};

// Get job by ID
export const getJobById = (id) => {
    return request(`${API_URL}/${id}`);
};

// Add job
export const addJob = (job) => {
    return request(API_URL, {
        method: "POST",
        body: JSON.stringify(job)
    });
};

// Update job
export const updateJob = (id, job) => {
    return request(`${API_URL}/${id}`, {
        method: "PUT",
        body: JSON.stringify(job)
    });
};

// Delete job
export const deleteJob = (id) => {
    return request(`${API_URL}/${id}`, {
        method: "DELETE"
    });
};

// Search by company
export const searchJobs = (companyName) => {
    return request(
        `${API_URL}/search?companyName=${encodeURIComponent(companyName)}`
    );
};

// Filter by status
export const filterJobsByStatus = (status) => {
    return request(
        `${API_URL}/status/${encodeURIComponent(status)}`
    );
};
