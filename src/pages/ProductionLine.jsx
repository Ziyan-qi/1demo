import React, { useState } from 'react';
import { Tabs, Card, Table, Tag, Progress, Badge, Timeline, Typography, Space, Row, Col, Descriptions } from 'antd';
import {
  ToolOutlined,
  CheckCircleOutlined,
  SyncOutlined,
  DatabaseOutlined,
  RobotOutlined,
  PrinterOutlined,
  ScanOutlined,
  ThunderboltOutlined,
  InboxOutlined,
} from '@ant-design/icons';
import { productionLines } from '../mock/data';

const { Title, Text } = Typography;

// 每条产线的工艺流程步骤
const lineProcessSteps = {
  L001: [
    { title: '基胶加注', color: 'green', icon: <DatabaseOutlined />, desc: '罐区基胶 → DCS数采加注量', source: 'DCS' },
    { title: '粉料投料', color: 'blue', icon: <ThunderboltOutlined />, desc: '四楼投粉料 → MES记录', source: 'MES' },
    { title: '调色液加注', color: 'green', icon: <DatabaseOutlined />, desc: '调色等液体料 → DCS数采', source: 'DCS' },
    { title: '粘合成型', color: 'green', icon: <ToolOutlined />, desc: '粘合机成型生产', source: '设备' },
  ],
  L002: [
    { title: '基胶进反应釜', color: 'green', icon: <DatabaseOutlined />, desc: '罐区基胶 → 反应釜', source: 'DCS' },
    { title: '反应釜生产', color: 'green', icon: <SyncOutlined />, desc: '反应釜搅拌生产 → 进中转罐', source: '批控' },
    { title: '中转罐暂存', color: 'blue', icon: <DatabaseOutlined />, desc: '中转罐暂存 → 进成型机', source: '设备' },
    { title: '成型机+粉料', color: 'blue', icon: <ToolOutlined />, desc: '成型机同时进粉料', source: '人工' },
  ],
  L003: [
    { title: '基胶进反应釜', color: 'green', icon: <DatabaseOutlined />, desc: '基胶进反应釜搅拌', source: 'DCS' },
    { title: '搅拌', color: 'green', icon: <SyncOutlined />, desc: '反应釜搅拌', source: '设备' },
    { title: '粉料投料', color: 'blue', icon: <ThunderboltOutlined />, desc: '人工投粉料 → MES介入', source: 'MES' },
  ],
  L004: [
    { title: '箱码扫描', color: 'blue', icon: <ScanOutlined />, desc: '扫描MES箱码确认', source: 'MES' },
    { title: 'AI计数识别', color: 'green', icon: <RobotOutlined />, desc: '摄像头+AI识别装箱数量', source: 'AI' },
    { title: '装箱', color: 'green', icon: <InboxOutlined />, desc: '产品装箱', source: '设备' },
    { title: '封箱', color: 'green', icon: <CheckCircleOutlined />, desc: '封箱完成', source: '设备' },
    { title: '打标', color: 'green', icon: <PrinterOutlined />, desc: '打印箱码/单件码', source: '打标机' },
  ],
};

const statusConfig = {
  running: { color: '#52c41a', text: '运行中' },
  stopped: { color: '#d9d9d9', text: '停机' },
  maintenance: { color: '#ff4d4f', text: '维修中' },
};

const ProductionLine = () => {
  const [activeTab, setActiveTab] = useState('L001');

  // 设备监控表格列定义
  const equipmentColumns = [
    { title: '设备编号', dataIndex: 'id', key: 'id', width: 100 },
    { title: '设备名称', dataIndex: 'name', key: 'name', width: 120 },
    {
      title: '状态', dataIndex: 'status', key: 'status', width: 100,
      render: (status) => {
        const config = {
          running: { color: 'success', text: '运行中' },
          stopped: { color: 'default', text: '停机' },
          maintenance: { color: 'error', text: '维修中' },
        };
        return <Badge status={config[status]?.color} text={config[status]?.text} />;
      },
    },
    {
      title: '负载', dataIndex: 'load', key: 'load', width: 150,
      render: (load) => <Progress percent={load} size="small" status={load > 90 ? 'exception' : 'active'} />,
    },
    {
      title: 'MES介入', dataIndex: 'needMES', key: 'needMES', width: 100,
      render: (needMES) => needMES ? <Tag color="blue">需要</Tag> : <Tag>否</Tag>,
    },
  ];

  // 物料表格列定义
  const materialColumns = [
    { title: '物料类型', dataIndex: 'type', key: 'type' },
    { title: '批次号', dataIndex: 'batch', key: 'batch' },
    { title: '数量', dataIndex: 'qty', key: 'qty', render: (v, r) => `${v} ${r.unit}` },
    {
      title: '数据来源', dataIndex: 'source', key: 'source',
      render: (source) => {
        const colorMap = { 'DCS数采': 'green', 'MES人工记录': 'blue', '人工投料': 'orange' };
        return <Tag color={colorMap[source] || 'default'}>{source}</Tag>;
      },
    },
  ];

  // 生成每个 Tab 的内容
  const tabItems = productionLines.map(line => {
    const statusInfo = statusConfig[line.status];
    const steps = lineProcessSteps[line.id] || [];

    return {
      key: line.id,
      label: (
        <Space>
          <Badge status={line.status === 'running' ? 'success' : line.status === 'maintenance' ? 'error' : 'default'} />
          {line.name}
        </Space>
      ),
      children: (
        <div>
          {/* 产线基本信息 */}
          <Descriptions bordered size="small" column={4} style={{ marginBottom: 16 }}>
            <Descriptions.Item label="产线名称">{line.name}</Descriptions.Item>
            <Descriptions.Item label="别名">{line.alias}</Descriptions.Item>
            <Descriptions.Item label="位置">{line.location}</Descriptions.Item>
            <Descriptions.Item label="状态">
              <Tag color={statusInfo.color}>{statusInfo.text}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="当前工单">{line.currentWorkOrder || '无'}</Descriptions.Item>
            <Descriptions.Item label="生产产品">{line.product}</Descriptions.Item>
            <Descriptions.Item label="计划产量">{line.plannedQty} 只</Descriptions.Item>
            <Descriptions.Item label="已完成">{line.completedQty} 只</Descriptions.Item>
          </Descriptions>

          <Row gutter={16}>
            {/* 设备监控 */}
            <Col span={10}>
              <Card title="设备监控" size="small" bordered>
                <Table
                  dataSource={line.equipment}
                  columns={equipmentColumns}
                  pagination={false}
                  size="small"
                  rowKey="id"
                />
              </Card>
            </Col>

            {/* 物料投料 */}
            <Col span={8}>
              <Card title="物料投料" size="small" bordered>
                {line.materials.length > 0 ? (
                  <Table
                    dataSource={line.materials}
                    columns={materialColumns}
                    pagination={false}
                    size="small"
                    rowKey={(r, i) => i}
                  />
                ) : (
                  <div style={{ textAlign: 'center', padding: 20, color: '#999' }}>暂无物料数据</div>
                )}
              </Card>
            </Col>

            {/* 工艺流程 */}
            <Col span={6}>
              <Card title="工艺流程" size="small" bordered>
                <Timeline
                  items={steps.map(step => ({
                    color: step.color,
                    dot: step.icon,
                    children: (
                      <div>
                        <Text strong style={{ fontSize: 13 }}>{step.title}</Text>
                        <br />
                        <Text type="secondary" style={{ fontSize: 11 }}>{step.desc}</Text>
                        <br />
                        <Tag style={{ fontSize: 10, marginTop: 2 }} color={step.source === 'MES' ? 'blue' : step.source === 'AI' ? 'purple' : 'default'}>
                          {step.source}
                        </Tag>
                      </div>
                    ),
                  }))}
                />
              </Card>
            </Col>
          </Row>
        </div>
      ),
    };
  });

  return (
    <div>
      <Title level={4} style={{ marginBottom: 20 }}>
        <ToolOutlined /> 产线详情
      </Title>
      <Tabs activeKey={activeTab} onChange={setActiveTab} items={tabItems} type="card" />
    </div>
  );
};

export default ProductionLine;