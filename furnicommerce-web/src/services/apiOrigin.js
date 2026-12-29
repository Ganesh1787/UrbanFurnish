const apiOrigin = process.env.REACT_APP_API_ORIGIN
    || `${window.location.protocol}//${window.location.hostname}:8080`;

export default apiOrigin;
