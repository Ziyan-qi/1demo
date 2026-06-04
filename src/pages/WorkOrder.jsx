import React, { useState } from 'react';
import { Card, Table, Tag, Button, Space, Typography, Modal, Descriptions, Row, Col, Statistic, Progress } from 'antd';
import {
  PlusOutlined,
  CheckCircleOutlined,
  SyncOutlined,
  ClockCircleOutlined,
  RedoOutlined,
  EyeOutlined,
  UnorderedListOutlined,
} from '@ant-design/icons';
import { workOrders } from '../mock/data';

const { Title, Text } = Typography;

// 工单状态配置
const statusConfig = {
  pending: { color: 'default', text: '待生产', icon: <ClockCircleOutlined /> },
  in_production: { color: 'processing', text: '生产中', icon: <SyncOutlined /> },
  completed: { color: 'success', text: '已完成', icon: <CheckCircleOutlined /> },
  rework: { color: 'warning', text: '返修中', icon: <RedoOutlined /> },
};

const WorkOrder = () => {
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailVisible, setDetailVisible] = useState(false);

  // 表格列定义
  const columns = [
    {
      title: '工单号', dataIndex: 'id', key: 'id', width: 150,
      render: (text) => <Text strong>{text}</Text>,
    },
    {
      title: 'SAP订单号', dataIndex: 'sapOrderNo', key: 'sapOrderNo', width: 180,
      render: (text) => text ? <Tag color="blue">{text}</Tag> : <Text type="secondary">-</Text>,
    },
    { title: '产品', dataIndex: 'product', key: 'product', width: 150 },
    { title: '产品编码', dataIndex: 'productCode', key: 'productCode', width: 120 },
    { title: '产线', dataIndex: 'lineName', key: 'lineName', width: 100 },
    {
      title: '状态', dataIndex: 'status', key: 'status', width: 100,
      render: (status) => {
        const config = statusConfig[status];
        return <Tag color={config.color} icon={config.icon}>{config.text}</Tag>;
      },
    },
    {
      title: '进度', key: 'progress', width: 180,
      render: (_, record) => (
        <div>
          <Progress
            percent={Math.round((record.completedQty / record.plannedQty) * 100)}
            size="small"
            status={record.status === 'completed' ? 'success' : 'active'}
          />
          <Text type="secondary" style={{ fontSize: 11 }}>{record.completedQty}/{record.plannedQty}</Text>
        </div>
      ),
    },
    {
      title: '计划时间', key: 'planTime', width: 200,
      render: (_, record) => (
        <div>
          <Text style={{ fontSize: 12 }}>{record.planStartTime}</Text>
          <br />
          <Text type="secondary" style={{ fontSize: 12 }}>至 {record.planEndTime}</Text>
        </div>
      ),
    },
    {
      title: '操作', key: 'action', width: 120, fixed: 'right',
      render: (_, record) => (
        <Space>
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => { setSelectedOrder(record); setDetailVisible(true); }}>
            详情
          </Button>
        </Space>
      ),
    },
  ];

  // 统计各状态工单数量
  const pendingCount = workOrders.filter(o => o.status === 'pending').length;
  const inProductionCount = workOrders.filter(o => o.status === 'in_production').length;
  const reworkCount = workOrders.filter(o => o.status === 'rework').length;
  const completedCount = workOrders.filter(o => o.status === 'completed').length;

  return (
    <div>
      <Title level={4} style={{ marginBottom: 20 }}>
        <UnorderedListOutlined /> 工单管理
      </Title>

      {/* 统计卡片 */}
      <Row gutter={16} style={{ marginBottom: 20 }}>
        <Col span={6}>
          <Card size="small"><Statistic title="待生产" value={pendingCount} valueStyle={{ color: '#8c8c8c' }} prefix={<ClockCircleOutlined />} /></Card>
        </Col>
        <Col span={6}>
          <Card size="small"><Statistic title="生产中" value={inProductionCount} valueStyle={{ color: '#1890ff' }} prefix={<SyncOutlined />} /></Card>
        </Col>
        <Col span={6}>
          <Card size="small"><Statistic title="返修中" value={reworkCount} valueStyle={{ color: '#faad14' }} prefix={<RedoOutlined />} /></Card>
        </Col>
        <Col span={6}>
          <Card size="small"><Statistic title="已完成" value={completedCount} valueStyle={{ color: '#52c41a' }} prefix={<CheckCircleOutlined />} /></Card>
        </Col>
      </Row>

      {/* 工单列表 */}
      <Card size="small">
        <Table
          dataSource={workOrders}
          columns={columns}
          rowKey="id"
          size="small"
          scroll={{ x: 1200 }}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      {/* 工单详情弹窗 */}
      <Modal
        title="工单详情"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        width={700}
        footer={[
          <Button key="close" onClick={() => setDetailVisible(false)}>关闭</Button>,
        ]}
      >
        {selectedOrder && (
          <div>
            <Descriptions bordered size="small" column={2} style={{ marginBottom: 16 }}>
              <Descriptions.Item label="工单号">{selectedOrder.id}</Descriptions.Item>
              <Descriptions.Item label="SAP订单号">{selectedOrder.sapOrderNo || '-'}</Descriptions.Item>
              <Descriptions.Item label="产品">{selectedOrder.product}</Descriptions.Item>
              <Descriptions.Item label="产品编码">{selectedOrder.productCode}</Descriptions.Item>
              <Descriptions.Item label="产线">{selectedOrder.lineName}</Descriptions.Item>
              <Descriptions.Item label="状态">
                <Tag color={statusConfig[selectedOrder.status].color} icon={statusConfig[selectedOrder.status].icon}>
                  {statusConfig[selectedOrder.status].text}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="计划数量">{selectedOrder.plannedQty} 只</Descriptions.Item>
              <Descriptions.Item label="合格数量">{selectedOrder.goodQty} 只</Descriptions.Item>
              <Descriptions.Item label="不良数量">{selectedOrder.scrapQty} 只</Descriptions.Item>
              <Descriptions.Item label="完成率">
                {Math.round((selectedOrder.completedQty / selectedOrder.plannedQty) * 100)}%
              </Descriptions.Item>
              <Descriptions.Item label="计划开始">{selectedOrder.planStartTime}</Descriptions.Item>
              <Descriptions.Item label="计划结束">{selectedOrder.planEndTime}</Descriptions.Item>
              <Descriptions.Item label="实际开始">{selectedOrder.actualStartTime || '-'}</Descriptions.Item>
              <Descriptions.Item label="实际结束">{selectedOrder.actualEndTime || '-'}</Descriptions.Item>
            </Descriptions>

            {/* 配方信息 */}
            <Card title="配方信息" size="small" style={{ marginBottom: 16 }}>
              <Row gutter={16}>
                <Col span={8}><Statistic title="基胶" value={selectedOrder.recipe.baseGlue} suffix={selectedOrder.recipe.unit} /></Col>
                <Col span={8}><Statistic title="粉料" value={selectedOrder.recipe.powder} suffix={selectedOrder.recipe.unit} /></Col>
                <Col span={8}><Statistic title="调色液" value={selectedOrder.recipe.colorant} suffix={selectedOrder.recipe.unit} /></Col>
              </Row>
            </Card>

            {/* 物料批次 */}
            {selectedOrder.materials.length > 0 && (
              <Card title="物料批次追溯" size="small" style={{ marginBottom: 16 }}>
                <Table
                  dataSource={selectedOrder.materials}
                  columns={[
                    { title: '物料类型', dataIndex: 'type', key: 'type' },
                    { title: '批次号', dataIndex: 'batch', key: 'batch' },
                    { title: '用量', render: (_, r) => `${r.qty} ${r.unit}` },
                  ]}
                  pagination={false}
                  size="small"
                  rowKey={(r, i) => i}
                />
              </Card>
            )}

            {/* 返修信息 */}
            {selectedOrder.reworkInfo && (
              <Card title="返修信息" size="small" style={{ background: '#fffbe6' }}>
                <Descriptions bordered size="small" column={2}>
                  <Descriptions.Item label="返修类型">{selectedOrder.reworkInfo.type}</Descriptions.Item>
                  <Descriptions.Item label="原批次号">{selectedOrder.reworkInfo.originalBatch}</Descriptions.Item>
                  <Descriptions.Item label="返修原因" span={2}>{selectedOrder.reworkInfo.reason}</Descriptions.Item>
                  {selectedOrder.reworkInfo.returnDate && (
                    <Descriptions.Item label="退货日期">{selectedOrder.reworkInfo.returnDate}</Descriptions.Item>
                  )}
                </Descriptions>
              </Card>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default WorkOrder;