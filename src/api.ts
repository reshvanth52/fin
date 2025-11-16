export const convertImage = async (file: File): Promise<any> => {
  const form = new FormData();
  form.append("file", file);

  const res = await fetch("/convert", {
    method: "POST",
    body: form,
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(txt || "Conversion failed");
  }
  return res.json();
};