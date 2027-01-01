
const loadSchedules = async (filterValues = {}) => {
    try {
        setError("");

        const params = Object.fromEntries(
            Object.entries(filterValues).filter(
                ([key, value]) => value !== ""
            )
        );

        const response = await axios.get(API, { params });

        console.log("Schedules API Response:", response.data);

        const records = Array.isArray(response.data)
            ? response.data
            : response.data.data;

        if (!Array.isArray(records)) {
            throw new Error("Unexpected API response format");
        }

        setSchedules(records);

    } catch (err) {

        console.error("Schedules API Error:", err);

        console.error(
            "Backend Response:",
            err.response?.data
        );

        setError(
            err.response?.data?.message ||
            err.message ||
            "Failed to fetch schedules"
        );
    }
};
