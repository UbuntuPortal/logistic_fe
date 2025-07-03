/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import Request from "@/components/ff/request-component";

function FFRequest() {
  return (
    <main className="flex-1 overflow-y-auto">
      <Request
        onViewRequest={(id) => console.log("View request:", id)}
        onEditRequest={(id) => console.log("Edit request:", id)}
        onDeleteRequest={(id) => console.log("Delete request:", id)}
      />
    </main>
  );
}

export default FFRequest;
