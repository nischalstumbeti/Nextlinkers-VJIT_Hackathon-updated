
"use client";

import { DocumentViewer } from "./document-viewer";
import { getRequestById } from "@/lib/storage";
import { useEffect, useState } from "react";
import type { UserRequest } from "@/lib/data";

export default function DocumentPage({ params }: { params: { id: string } }) {
  const [request, setRequest] = useState<UserRequest | null>(null);
  const { id } = params;

  useEffect(() => {
    if (id) {
      const fetchedRequest = getRequestById(id);
      setRequest(fetchedRequest);
    }
  }, [id]);

  return <DocumentViewer request={request} />;
}
