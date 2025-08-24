
"use client";

import { DocumentViewer } from "./document-viewer";
import { getRequestById } from "@/lib/storage";
import { useEffect, useState } from "react";
import type { UserRequest } from "@/lib/data";

export default function DocumentPage({ params }: { params: { id: string } }) {
  const [request, setRequest] = useState<UserRequest | null>(null);

  useEffect(() => {
    if (params.id) {
      const fetchedRequest = getRequestById(params.id);
      setRequest(fetchedRequest);
    }
  }, [params.id]);

  return <DocumentViewer request={request} />;
}
