import { DocumentViewer } from "./document-viewer";

// This is a Server Component that fetches the necessary data
// and passes it down to a Client Component for rendering.
export default function DocumentPage({ params }: { params: { id: string } }) {
  const requestId = params.id;
  
  // In a real application, you would fetch request details from a database here
  // using the requestId. For now, we will pass the ID to the client component.

  return <DocumentViewer requestId={requestId} />;
}
