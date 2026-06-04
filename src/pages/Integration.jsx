import React from 'react';
import { Card, Row, Col, Typography, Tag, Badge, Table, Space, Descriptions, Statistic, Divider, Timeline, Tabs, Alert } from 'antd';
import {
  ApiOutlined,
  CloudOutlined,
  DatabaseOutlined,
  CheckCircleOutlined,
  SyncOutlined,
  WarningOutlined,
  CloseCircleOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  SwapOutlined,
  SettingOutlined,
  LinkOutlined,
} from '@ant-design/icons';
import { integrationStatus, inventoryData, processCards } from '../mock/data';

const { Title, Text } = Typography;

const statusIcon = {
  connected: <Badge status="success" text="已连接" />,
  partial: <Badge status="warning" text="部分连接" />,
  disconnected: <Badge status="error" text="未连接" />,
};

const endpointStatusColor = {
  active: 'success',
  pending: 'warning',
  inactive: 'default',
  error: 'error',
};

const Integration = () => {
  const endpointColumns = [
    {
      title: '方向', dataIndex: 'direction', key: 'direction', width: 60,
      render: (d) => d === 'inbound' ? <ArrowDownOutlined style={{ color: '#1890ff' }} /> : <ArrowUpOutlined style={{ color: '#52c41a' }} />,
    },
    { title: '接口名称', dataIndex: 'name', key: 'name' },
    { title: '频率', dataIndex: 'frequency', key: 'frequency', render: (v) => <Tag>{v}</Tag> },
    {
      title: '状态', dataIndex: 'status', key: 'status', width: 80,
      render: (status) => <Badge status={endpointStatusColor[status]} text={status === 'active' ? '正常' : status === 'pending' ? '待开发' : '停用'} />,
    },
  ];

  const inventoryColumns = [
    { title: '物料名称', dataIndex: 'material', key: 'material' },
    { title: '物料编码', dataIndex: 'code', key: 'code', render: (t) => <Tag>{t}</Tag> },
    { title: '仓库', dataIndex: 'warehouse', key: 'warehouse' },
    { title: '当前库存', dataIndex: 'qty', key: 'qty', render: (v, r) => <Text strong>{v} {r.unit}</Text> },
    {
      title: '安全库存', dataIndex: 'minQty', key: 'minQty',
      render: (v, r) => {
        const isLow = r.qty <= v * 1.5;
        return <Text type={isLow ? 'danger' : 'secondary'}>{v} {r.unit}</Text>;
      },
    },
    {
      title: '库存状态', key: 'status',
      render: (_, r) => {
        const ratio = r.qty / r.minQty;
        if (ratio <= 1) return <Tag color="error">库存不足</Tag>;
        if (ratio <= 1.5) return <Tag color="warning">库存偏低</Tag>;
        return <Tag color="success">正常</Tag>;
      },
    },
  ];

  return (
    <div>
      <Title level={4} style={{ marginBottom: 20 }}>
        <ApiOutlined /> 系统对接
      </Title>

      <Tabs
        defaultActiveKey="1"
        items={[
          {
            key: '1',
            label: '对接状态总览',
            children: (
              <div>
                {/* 系统状态卡片 */}
                <Row gutter={16} style={{ marginBottom: 20 }}>
                  {integrationStatus.map(int => (
                    <Col span={6} key={int.id}>
                      <Card size="small" hoverable>
                        <div style={{ textAlign: 'center', marginBottom: 12 }}>
                          <Text strong style={{ fontSize: 16 }}>{int.name}</Text>
                          <br />
                          {statusIcon[int.status]}
                        </div>
                        <Divider style={{ margin: '8px 0' }} />
                        <Row gutter={8}>
                          <Col span={8}>
                            <Statistic title="接收" value={int.todayStats.received} valueStyle={{ fontSize: 16, color: '#1890ff' }} prefix={<ArrowDownOutlined />} />
                          </Col>
                          <Col span={8}>
                            <Statistic title="发送" value={int.todayStats.sent} valueStyle={{ fontSize: 16, color: '#52c41a' }} prefix={<ArrowUpOutlined />} />
                          </Col>
                          <Col span={8}>
                            <Statistic title="异常" value={int.todayStats.errors} valueStyle={{ fontSize: 16, color: int.todayStats.errors > 0 ? '#ff4d4f' : '#52c41a' }} />
                          </Col>
                        </Row>
                        <div style={{ marginTop: 8 }}>
                          <Text type="secondary" style={{ fontSize: 11 }}>最近同步: {int.lastSync.split(' ')[1]}</Text>
                        </div>
                      </Card>
                    </Col>
                  ))}
                </Row>

                {/* 接口详情 */}
                {integrationStatus.map(int => (
                  <Card
                    key={int.id}
                    title={<Space><LinkOutlined />{int.name}</Space>}
                    size="small"
                    style={{ marginBottom: 16 }}
                    extra={<Text type="secondary">{int.description}</Text>}
                  >
                    <Table
                      dataSource={int.endpoints}
                      columns={endpointColumns}
                      pagination={false}
                      size="small"
                      rowKey="name"
                    />
                  </Card>
                ))}
              </div>
            ),
          },
          {
            key: '2',
            label: 'WMS库存',
            children: (
              <div>
                <Alert
                  message="库存数据说明"
                  description="库存数据由WMS同步，MES用于消耗计算。采购到货后WMS推送MES生成材料入库检，检验结果同步WMS后入库。生产领料时WMS出库后MES更新线边库存。"
                  type="info"
                  showIcon
                  style={{ marginBottom: 16 }}
                />
                <Card size="small">
                  <Table
                    dataSource={inventoryData}
                    columns={inventoryColumns}
                    rowKey="code"
                    size="small"
                    pagination={false}
                  />
                </Card>
              </div>
            ),
          },
          {
            key: '3',
            label: '工艺卡片',
            children: (
              <div>
                {processCards.map(card => (
                  <Card key={card.id} title={`工艺卡片 - ${card.product} (${card.version})`} size="small" style={{ marginBottom: 16 }}>
                    <Table
                      dataSource={card.steps}
                      columns={[
                        { title: '序号', dataIndex: 'order', key: 'order', width: 60 },
                        { title: '工序名称', dataIndex: 'name', key: 'name' },
                        { title: '设备', dataIndex: 'equipment', key: 'equipment' },
                        {
                          title: '工艺参数', key: 'params',
                          render: (_, r) => (
                            <Space direction="vertical" size={0}>
                              {Object.entries(r.params).filter(([_, v]) => v !== '-').map(([k, v]) => (
                                <Text key={k} style={{ fontSize: 12 }}>{k}: {v}</Text>
                              ))}
                            </Space>
                          ),
                        },
                        { title: '物料', dataIndex: 'material', key: 'material' },
                        {
                          title: 'MES介入', dataIndex: 'needMES', key: 'needMES',
                          render: (v) => v ? <Tag color="blue">需要</Tag> : <Tag>否</Tag>,
                        },
                      ]}
                      pagination={false}
                      size="small"
                      rowKey="order"
                    />
                  </Card>
                ))}
              </div>
            ),
          },
          {
            key: '4',
            label: '对接说明',
            children: (
              <div>
                <Card size="small">
                  <Timeline
                    items={[
                      {
                        color: 'blue',
                        children: (
                          <div>
                            <Text strong>SAP对接</Text>
                            <br />
                            <Text type="secondary">• 接收SAP生产工单，自动创建MES工单</Text>
                            <br />
                            <Text type="secondary">• 生产报工数据推送SAP（产量、不良数、工时）</Text>
                            <br />
                            <Text type="secondary">• 物料主数据同步</Text>
                          </div>
                        ),
                      },
                      {
                        color: 'green',
                        children: (
                          <div>
                            <Text strong>WMS对接</Text>
                            <br />
                            <Text type="secondary">• 工单产出的半成品/成品推送WMS入库</Text>
                            <br />
                            <Text type="secondary">• 包装线成品入库通知（线边入库或直接入库，待定）</Text>
                            <br />
                            <Text type="secondary">• 采购到货后WMS推送MES生成材料入库检</Text>
                            <br />
                            <Text type="secondary">• 检验结果同步WMS → WMS入库 → MES存储库存</Text>
                            <br />
                            <Text type="secondary">• 生产领料：WMS出库 → MES更新线边库存</Text>
                          </div>
                        ),
                      },
                      {
                        color: 'green',
                        children: (
                          <div>
                            <Text strong>DCS对接</Text>
                            <br />
                            <Text type="secondary">• 罐区基胶加注量数采（1号产线）</Text>
                            <br />
                            <Text type="secondary">• 调色液等液体料加注量数采</Text>
                            <br />
                            <Text type="secondary">• 设备运行状态监控</Text>
                          </div>
                        ),
                      },
                      {
                        color: 'orange',
                        children: (
                          <div>
                            <Text strong>批控系统对接</Text>
                            <br />
                            <Text type="secondary">• 接收SAP工单后推送批控系统</Text>
                            <br />
                            <Text type="secondary">• 获取投料量、产量数据（部分工位无批控需MES介入）</Text>
                            <br />
                            <Text type="secondary">• 工艺卡片获取并图形展示</Text>
                            <br />
                            <Tag color="orange">部分接口待确定</Tag>
                          </div>
                        ),
                      },
                    ]}
                  />
                </Card>
              </div>
            ),
          },
        ]}
      />
    </div>
  );
};

export default Integration;