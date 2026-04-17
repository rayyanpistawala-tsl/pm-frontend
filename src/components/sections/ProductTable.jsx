import { DataTable } from "@/components/shared/DataTable";
import { currency, pct } from "@/lib/format";

const COLUMNS = [
  {
    header: "Product", key: "productName",
    render: (r) => <span className="font-medium">{r.productName}</span>,
  },
  {
    header: "Spend", key: "spend", align: "right",
    render: (r) => <span className="font-semibold">{currency(r.spend)}</span>,
  },
  {
    header: "CTR", key: "ctr", align: "right",
    render: (r) => pct(r.ctr),
  },
  {
    header: "CPC", key: "cpc", align: "right",
    render: (r) => currency(r.cpc),
  },
  {
    header: "Conversions", key: "conversions", align: "right",
    render: (r) => <span className="text-muted-foreground">{r.conversions}</span>,
  },
];

export function ProductTable({ products = [] }) {
  return (
    <DataTable
      data={products}
      columns={COLUMNS}
      searchKeys={["productName"]}
      defaultPageSize={10}
      title="Product Performance"
      subtitle="Grouped by product name from ad creative."
      emptyMessage="No product data."
    />
  );
}
