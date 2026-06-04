import React, { useState } from 'react';
import { Card, Row, Col, Statistic, Typography, Table, Tag, Space, Progress, Badge, Timeline, Button, Modal, Descriptions, Alert, Divider, Input } from 'antd';
import {
  InboxOutlined,
  ScanOutlined,
  RobotOutlined,
  PrinterOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  CameraOutlined,
  ToolOutlined,
} from '@ant-design/icons';
import { packagingData } from '../mock/data';

const { Title, Text } = Typography;

const Packaging = () => {
  const session = packagingData.currentSession;
  const [scanModalVisible, setScanModalVisible] = useState(false);
  const [aiModalVisible, setAiModalVisible] = useState(false);

  const boxStatusConfig = {
    empty: { color: 'default', text: '空箱' },
    filling: { color: 'processing', text: '装填中' },
    full: { color: 'warning', text: '已满' },
    sealed: { color: 'success', text: '已封箱' },
  };

  const recentColumns = [
    { title: '箱码', dataIndex: 'boxCode', key: 'boxCode', render: (t) => <Text strong style={{ fontSize: 12 }}>{t}</Text> },
    { title: '装箱数', dataIndex: 'items', key: 'items', render: (v) => `${v}/${session.boxCapacity}` },
    { title: '开始时间', dataIndex: 'startTime', key: 'startTime', render: (t) => <Text style={{ fontSize: 12 }}>{t}</Text> },
    { title: '结束时间', dataIndex: 'endTime', key: 'endTime', render: (t) => <Text style={{ fontSize: 12 }}>{t}</Text> },
    {
      title: '状态', dataIndex: 'status', key: 'status',
      render: (status) => {
        const config = boxStatusConfig[status];
        return <Tag color={config.color}>{config.text}</Tag>;
      },
    },
  ];

  const downtimeColumns = [
    { title: '开始时间', dataIndex: 'start', key: 'start' },
    { title: '结束时间', dataIndex: 'end', key: 'end' },
    { title: '原因', dataIndex: 'reason', key: 'reason' },
    { title: '时长(分钟)', dataIndex: 'duration', key: 'duration', render: (v) => <Tag>{v}min</Tag> },
  ];

  return (
    <div>
      <Title level={4} style={{ marginBottom: 20 }}>
        <InboxOutlined /> 包装管理
      </Title>

      {/* 核心统计 */}
      <Row gutter={16} style={{ marginBottom: 20 }}>
        <Col span={4}>
          <Card size="small" bordered={false} style={{ background: '#f0f5ff' }}>
            <Statistic title="总产量" value={session.totalProduced} suffix="只" valueStyle={{ fontSize: 20 }} />
          </Card>
        </Col>
        <Col span={4}>
          <Card size="small" bordered={false} style={{ background: '#f6ffed' }}>
            <Statistic title="已完成箱数" value={session.totalBoxes} suffix="箱" valueStyle={{ fontSize: 20 }} />
          </Card>
        </Col>
        <Col span={4}>
          <Card size="small" bordered={false} style={{ background: '#fff7e6' }}>
            <Statistic title="箱型" value={session.boxType} valueStyle={{ fontSize: 16 }} />
          </Card>
        </Col>
        <Col span={4}>
          <Card size="small" bordered={false} style={{ background: '#f0f5ff' }}>
            <Statistic title="装箱规格" value={session.boxCapacity} suffix="只/箱" valueStyle={{ fontSize: 20 }} />
          </Card>
        </Col>
        <Col span={4}>
          <Card size="small" bordered={false} style={{ background: session.aiDetection.confidence >= 95 ? '#f6ffed' : '#fff2f0' }}>
            <Statistic
              title="AI置信度"
              value={session.aiDetection.confidence}
              suffix="%"
              valueStyle={{ fontSize: 20, color: session.aiDetection.confidence >= 95 ? '#52c41a' : '#ff4d4f' }}
            />
          </Card>
        </Col>
        <Col span={4}>
          <Card size="small" bordered={false} style={{ background: '#f9f0ff' }}>
            <Statistic title="停机时间" value={session.downtime.reduce((s, d) => s + d.duration, 0)} suffix="min" valueStyle={{ fontSize: 20 }} />
          </Card>
        </Col>
      </Row>

      <Row gutter={16}>
        {/* 左侧：当前装箱状态 */}
        <Col span={12}>
          <Card
            title={
              <Space>
                <InboxOutlined />
                <span>当前装箱状态</span>
              </Space>
            }
            size="small"
            style={{ marginBottom: 16 }}
            extra={
              <Space>
                <Button size="small" icon={<ScanOutlined />} onClick={() => setScanModalVisible(true)}>扫描箱码</Button>
                <Button size="small" icon={<CameraOutlined />} onClick={() => setAiModalVisible(true)}>AI检测</Button>
              </Space>
            }
          >
            <Descriptions bordered size="small" column={2} style={{ marginBottom: 16 }}>
              <Descriptions.Item label="当前箱码">
                <Text strong>{session.currentBox.boxCode}</Text>
                {session.currentBox.scanned && <Tag color="success" style={{ marginLeft: 8 }}>已扫描</Tag>}
              </Descriptions.Item>
              <Descriptions.Item label="箱型">{session.boxType}</Descriptions.Item>
              <Descriptions.Item label="当前装箱数">
                <Space>
                  <Text strong style={{ fontSize: 20, color: '#1890ff' }}>{session.currentBox.currentCount}</Text>
                  <Text>/ {session.boxCapacity}</Text>
                </Space>
              </Descriptions.Item>
              <Descriptions.Item label="状态">
                <Tag color={boxStatusConfig[session.currentBox.status].color}>
                  {boxStatusConfig[session.currentBox.status].text}
                </Tag>
              </Descriptions.Item>
            </Descriptions>

            <div style={{ marginBottom: 8 }}>
              <Text type="secondary">装箱进度</Text>
            </div>
            <Progress
              percent={Math.round((session.currentBox.currentCount / session.boxCapacity) * 100)}
              status="active"
              strokeColor="#1890ff"
            />

            {/* AI检测状态 */}
            <Card size="small" style={{ marginTop: 16, background: '#fafafa' }} title={<Space><RobotOutlined />AI视觉检测状态</Space>}>
              <Row gutter={16}>
                <Col span={8}><Statistic title="检测模型" value={session.aiDetection.model} valueStyle={{ fontSize: 14 }} /></Col>
                <Col span={8}><Statistic title="帧率" value={session.aiDetection.fps} suffix="FPS" valueStyle={{ fontSize: 14 }} /></Col>
                <Col span={8}><Statistic title="最近更新" value={session.aiDetection.lastUpdate.split(' ')[1]} valueStyle={{ fontSize: 14 }} /></Col>
              </Row>
              {session.aiDetection.alerts.map((alert, i) => (
                <Alert key={i} message={alert} type="warning" showIcon style={{ marginTop: 8 }} />
              ))}
            </Card>
          </Card>

          {/* 停机记录 */}
          <Card title={<Space><ToolOutlined />停机记录（已扣除）</Space>} size="small">
            <Table
              dataSource={session.downtime}
              columns={downtimeColumns}
              pagination={false}
              size="small"
              rowKey={(r, i) => i}
            />
          </Card>
        </Col>

        {/* 右侧：最近装箱记录 */}
        <Col span={12}>
          <Card title="最近装箱记录" size="small">
            <Table
              dataSource={session.recentBoxes}
              columns={recentColumns}
              pagination={false}
              size="small"
              rowKey="boxCode"
            />
            <div style={{ marginTop: 12 }}>
              <Divider orientation="left" style={{ fontSize: 12 }}>包装流程说明</Divider>
              <Timeline
                items={[
                  { color: 'blue', children: <Text style={{ fontSize: 12 }}>① 扫描MES箱码确认</Text> },
                  { color: 'purple', children: <Text style={{ fontSize: 12 }}>② AI摄像头识别装箱数量</Text> },
                  { color: 'green', children: <Text style={{ fontSize: 12 }}>③ 达到装箱数 → 封箱</Text> },
                  { color: 'green', children: <Text style={{ fontSize: 12 }}>④ 打标机打印箱码+单件码</Text> },
                  { color: 'green', children: <Text style={{ fontSize: 12 }}>⑤ 记录装箱时间（停机时间扣除）</Text> },
                ]}
              />
            </div>
          </Card>
        </Col>
      </Row>

      {/* 扫描箱码弹窗 */}
      <Modal title="扫描箱码" open={scanModalVisible} onCancel={() => setScanModalVisible(false)} footer={null}>
        <div style={{ textAlign: 'center', padding: 20 }}>
          <ScanOutlined style={{ fontSize: 48, color: '#1890ff', marginBottom: 16 }} />
          <p>请使用扫描枪扫描包装箱上的MES箱码</p>
          <Input.Search placeholder="或手动输入箱码" enterButton="确认" size="large" style={{ maxWidth: 400 }} />
        </div>
      </Modal>

      {/* AI检测弹窗 */}
      <Modal title="AI视觉检测" open={aiModalVisible} onCancel={() => setAiModalVisible(false)} width={600} footer={null}>
        <div style={{ textAlign: 'center', padding: 20 }}>
          <CameraOutlined style={{ fontSize: 48, color: '#722ed1', marginBottom: 16 }} />
          <p>AI视觉检测模拟界面</p>
          <Card style={{ background: '#1a1a2e', color: '#fff', textAlign: 'left' }}>
            <Row gutter={16}>
              <Col span={12}>
                <Text style={{ color: '#52c41a' }}>● 检测运行中</Text>
                <br /><br />
                <Text style={{ color: '#aaa' }}>检测模型: YOLO-v8-MES</Text><br />
                <Text style={{ color: '#aaa' }}>检测目标: 包装箱产品计数</Text><br />
                <Text style={{ color: '#aaa' }}>当前帧率: 30 FPS</Text><br />
                <Text style={{ color: '#aaa' }}>检测置信度: 96.5%</Text>
              </Col>
              <Col span={12}>
                <div style={{ background: '#000', height: 150, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ color: '#555' }}>📷 摄像头画面模拟</Text>
                </div>
                <div style={{ marginTop: 8 }}>
                  <Text style={{ color: '#52c41a', fontSize: 20, fontWeight: 'bold' }}>检测数量: 18</Text>
                  <Text style={{ color: '#aaa', marginLeft: 8 }}>/ {session.boxCapacity}</Text>
                </div>
              </Col>
            </Row>
          </Card>
        </div>
      </Modal>
    </div>
  );
};

export default Packaging;