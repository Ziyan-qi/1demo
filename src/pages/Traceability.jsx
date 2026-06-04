import React, { useState } from 'react';
import { Card, Input, Typography, Descriptions, Table, Timeline, Tag, Space, Row, Col, Alert, Steps, message } from 'antd';
import {
  SearchOutlined,
  InboxOutlined as PackageIcon,
  ToolOutlined,
  CheckCircleOutlined,
  FileSearchOutlined,
} from '@ant-design/icons';
import { traceabilityData } from '../mock/data';

const { Title, Text } = Typography;
const { Search } = Input;

const Traceability = () => {
  const [batchNo, setBatchNo] = useState('');
  const [traceData, setTraceData] = useState(null);
  const [searched, setSearched] = useState(false);

  const handleSearch = (value) => {
    if (!value.trim()) {
      message.warning('请输入批次号');
      return;
    }
    const data = traceabilityData[value.trim()];
    setTraceData(data || null);
    setSearched(true);
    setBatchNo(value.trim());
  };

  return (
    <div>
      <Title level={4} style={{ marginBottom: 20 }}>
        <FileSearchOutlined /> 物料追溯
      </Title>

      {/* 搜索区域 */}
      <Card size="small" style={{ marginBottom: 20 }}>
        <Search
          placeholder="输入批次号进行追溯查询，如: BATCH-2024-0603-001"
          enterButton="追溯查询"
          size="large"
          onSearch={handleSearch}
          defaultValue="BATCH-2024-0603-001"
          style={{ maxWidth: 600 }}
        />
        <div style={{ marginTop: 8 }}>
          <Text type="secondary">提示：可输入生产批次号、箱码进行正反向追溯</Text>
        </div>
      </Card>

      {/* 未找到提示 */}
      {searched && !traceData && (
        <Alert message="未找到该批次号的追溯数据" type="warning" showIcon style={{ marginBottom: 20 }} />
      )}

      {/* 追溯结果 */}
      {traceData && (
        <div>
          {/* 追溯链路概览 */}
          <Card title="追溯链路概览" size="small" style={{ marginBottom: 16 }}>
            <Steps
              direction="horizontal"
              size="small"
              current={5}
              items={[
                { title: '原料入库', icon: <PackageIcon />, description: traceData.materials.map(m => m.batch).join(', ') },
                { title: '投料生产', icon: <ToolOutlined />, description: traceData.workOrder },
                { title: '过程检验', icon: <CheckCircleOutlined />, description: '合格' },
                { title: '包装', icon: <PackageIcon />, description: `${traceData.packages.length}箱` },
                { title: '成品入库', icon: <PackageIcon />, description: '待入库' },
              ]}
            />
          </Card>

          <Row gutter={16}>
            {/* 左侧：基本信息 + 原料追溯 */}
            <Col span={12}>
              <Card title="批次基本信息" size="small" style={{ marginBottom: 16 }}>
                <Descriptions bordered size="small" column={2}>
                  <Descriptions.Item label="批次号">{traceData.batchNo}</Descriptions.Item>
                  <Descriptions.Item label="产品">{traceData.product}</Descriptions.Item>
                  <Descriptions.Item label="工单">{traceData.workOrder}</Descriptions.Item>
                  <Descriptions.Item label="产线">{traceData.line}</Descriptions.Item>
                  <Descriptions.Item label="产量">{traceData.qty} 只</Descriptions.Item>
                  <Descriptions.Item label="合格品">{traceData.goodQty} 只</Descriptions.Item>
                  <Descriptions.Item label="不良品">{traceData.scrapQty} 只</Descriptions.Item>
                  <Descriptions.Item label="操作员">{traceData.operator}</Descriptions.Item>
                  <Descriptions.Item label="开始时间" span={2}>{traceData.startTime}</Descriptions.Item>
                  <Descriptions.Item label="结束时间" span={2}>{traceData.endTime}</Descriptions.Item>
                </Descriptions>
              </Card>

              <Card title="原料批次追溯（正向）" size="small">
                <Table
                  dataSource={traceData.materials}
                  columns={[
                    { title: '物料类型', dataIndex: 'type', key: 'type' },
                    { title: '批次号', dataIndex: 'batch', key: 'batch', render: (t) => <Tag color="blue">{t}</Tag> },
                    { title: '供应商', dataIndex: 'supplier', key: 'supplier' },
                    { title: '用量', render: (_, r) => `${r.qty} ${r.unit}` },
                    {
                      title: '检验结果', dataIndex: 'testResult', key: 'testResult',
                      render: (v) => <Tag color={v === '合格' ? 'success' : 'error'}>{v}</Tag>,
                    },
                  ]}
                  pagination={false}
                  size="small"
                  rowKey={(r, i) => i}
                />
              </Card>
            </Col>

            {/* 右侧：工艺过程 + 包装追溯 */}
            <Col span={12}>
              <Card title="工艺过程追溯" size="small" style={{ marginBottom: 16 }}>
                <Timeline
                  items={traceData.processSteps.map(step => ({
                    color: step.needMES ? 'blue' : 'green',
                    children: (
                      <div>
                        <Space>
                          <Text strong>{step.step}</Text>
                          <Tag style={{ fontSize: 10 }}>{step.time}</Tag>
                          {step.needMES && <Tag color="blue" style={{ fontSize: 10 }}>MES介入</Tag>}
                        </Space>
                        <br />
                        <Text type="secondary" style={{ fontSize: 12 }}>设备: {step.equipment}</Text>
                        <br />
                        <Text type="secondary" style={{ fontSize: 12 }}>参数: {step.params}</Text>
                        <br />
                        <Text type="secondary" style={{ fontSize: 12 }}>操作员: {step.operator}</Text>
                      </div>
                    ),
                  }))}
                />
              </Card>

              <Card title="包装箱追溯" size="small">
                <Table
                  dataSource={traceData.packages}
                  columns={[
                    { title: '箱码', dataIndex: 'boxCode', key: 'boxCode', render: (t) => <Text strong style={{ fontSize: 12 }}>{t}</Text> },
                    { title: '装箱数', dataIndex: 'items', key: 'items' },
                    { title: '开始时间', dataIndex: 'startTime', key: 'startTime' },
                    { title: '结束时间', dataIndex: 'endTime', key: 'endTime' },
                  ]}
                  pagination={false}
                  size="small"
                  rowKey="boxCode"
                />
                <div style={{ marginTop: 8 }}>
                  <Text type="secondary">单件码生成规则：箱码 + 流水号（如 BOX-20240603-0001-001 ~ 025）</Text>
                </div>
              </Card>
            </Col>
          </Row>
        </div>
      )}
    </div>
  );
};

export default Traceability;