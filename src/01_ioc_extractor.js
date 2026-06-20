// Get the current item being processed directly from the n8n loop
const item = $json;

// Extract columns based on the Kaggle dataset schema
const bodyText = item.text_combined || '';
const emailLabel = item.label !== undefined ? item.label : 'Unknown';

// Regex pattern to find Indicators of Compromise (URLs/Domains)
const urlPattern = /https?:\/\/[^\s<>"]+|www\.[^\s<>"]+/g;
const extractedUrls = bodyText.match(urlPattern) || [];

// Clean up trailing punctuation from Regex matches
const cleanedUrls = extractedUrls.map(url => url.replace(/[.,;:()\[\]{}]+$/, ''));

// Remove duplicates to create a clean IoC list
const uniqueUrls = [...new Set(cleanedUrls)];

// Return the final formatted object for the LLM pipeline
return {
  json: {
    sender: "Unknown",     
    subject: "No Subject", 
    body: bodyText,
    label: emailLabel,
    extracted_urls: uniqueUrls,
    ioc_count: uniqueUrls.length
  }
};