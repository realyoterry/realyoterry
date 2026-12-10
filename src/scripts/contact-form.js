export async function submitContactMessage(url, formData, fetcher = fetch) {
  const response = await fetcher(url, {
    method: 'POST',
    body: formData,
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`Contact form request failed with status ${response.status}`);
  }
}
