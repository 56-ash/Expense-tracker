import { Text, Paper, Divider, Box } from "@mantine/core";
import PageContainer from "../layout/PageContainer";
import ImportExport from "../components/ImportExport";

const ImportExportPage = () => {
  return (
    <PageContainer>
      <Text
        size={35}
        weight={700}
        mb={20}
        sx={(theme) => ({
          color:
            theme.colorScheme === "dark"
              ? theme.colors.dark[1]
              : theme.colors.gray[9],
        })}
      >
        数据导入导出
      </Text>

      <Paper p="xl" radius="md" withBorder>
        <Text size="lg" weight={500} mb="md">
          导出数据
        </Text>
        <Text size="sm" color="dimmed" mb="md">
          将您的所有数据（预算、支出记录、分类）导出为 JSON 文件备份。
        </Text>
        <Box mb="xl">
          <ImportExport />
        </Box>

        <Divider my="xl" />

        <Text size="lg" weight={500} mb="md">
          导入数据
        </Text>
        <Text size="sm" color="dimmed" mb="md">
          从之前导出的 JSON 文件恢复数据。警告：导入将覆盖当前所有数据。
        </Text>
      </Paper>
    </PageContainer>
  );
};

export default ImportExportPage;
