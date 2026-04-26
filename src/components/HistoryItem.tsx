import { useState } from "react";
import { Card, Text } from "@mantine/core";
import HistoryModal from "./HistoryModal";

type HistoryItemProps = {
  label: string;
  amount: number;
  type: string;
  id: string;
  dateCreated: string;
  category: string;
  isRecurring?: boolean;
  recurringGroupId?: string;
  recurringMonth?: number;
};

const HistoryItem = ({
  label,
  amount,
  type,
  id,
  dateCreated,
  category,
  isRecurring,
  recurringGroupId,
  recurringMonth,
}: HistoryItemProps) => {
  const [opened, setOpened] = useState(false);
  // #69DB7C is green.4 and #FF8787 is red.4.
  const color =
    type === "Budget" || type === "Expenses Reset" ? "#69DB7C" : "#FF8787";

  return (
    <>
      <HistoryModal
        opened={opened}
        setOpened={setOpened}
        label={label}
        amount={amount}
        type={type}
        dateCreated={dateCreated}
        id={id}
        category={category}
        isRecurring={isRecurring}
        recurringGroupId={recurringGroupId}
        recurringMonth={recurringMonth}
      />
      <Card
        shadow="sm"
        style={{
          height: "50px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderRight: `4px solid ${color}`,
          borderLeft: isRecurring ? `4px solid #4C6EF5` : undefined,
        }}
        onClick={() => {
          setOpened(true);
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          {isRecurring && (
            <Text size={11} color="#4C6EF5" weight={600}>
              🔄 Monthly ({recurringMonth !== undefined ? recurringMonth + 1 : "?"}/6)
            </Text>
          )}
          <Text weight={500} size={15}>
            {/* Truncate the label if its length exceeds 44 characters */}
            {label.length > 44 ? label.slice(0, 44) + "..." : label}
          </Text>
        </div>
        <Text size={15} color={color} weight={500}>
          {/* Display the correct sign based on the type of transaction */}
          {type === "Budget" || type === "Expenses Reset" ? "+" : "-"}$
          {amount.toLocaleString("en-US")}
        </Text>
      </Card>
    </>
  );
};

export default HistoryItem;
