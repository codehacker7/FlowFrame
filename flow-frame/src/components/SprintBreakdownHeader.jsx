import React from 'react'
import { ListCollapse, ListEnd } from "lucide-react";
import { Button } from "../ui/button";

const SprintBreakdownHeader = () => {
  return (
          <div className="mb-6 flex items-center gap-3">
        <h2
          className="text-xl font-semibold"
          style={{ color: "var(--color-text)" }}
        >
          Sprint Breakdown
        </h2>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={()=>{}}
            className="flex items-center gap-2"
          >
            <ListEnd size={16} />
            Expand All
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={()=>{}}
            className="flex items-center gap-2"
          >
            <ListCollapse size={16} />
            Collapse All
          </Button>
        </div>


      </div>
  )
}

export default SprintBreakdownHeader