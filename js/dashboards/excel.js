(function (window, document) {
    'use strict';
    var H = window.Dashboard && window.Dashboard.helpers;
    if (!H) return;

    var DATA = {
        'call-center-excel': {
            title: 'Call Center Performance Analysis',
            subtitle: '1,000 calls across five representatives Â· five pivot tables Â· Business Summary sheet',
            kpis: [
                { label: 'Calls', value: '1,000', note: 'Workbook total' },
                { label: 'Representatives', value: '5' },
                { label: 'Total revenue', value: '$96,623' },
                { label: 'Lead rep R03', value: '$20,872' },
                { label: 'Peak day', value: 'Saturday', note: '$16,048' }
            ],
            chartTitle: 'Revenue by representative',
            labels: ['R01', 'R02', 'R03', 'R04', 'R05'],
            values: [17420, 18611, 20872, 19004, 20716],
            columns: ['Representative', 'Calls', 'Revenue', 'Share'],
            rows: [['R01', '186', '$17,420', '18.0%'], ['R02', '204', '$18,611', '19.3%'], ['R03', '238', '$20,872', '21.6%'], ['R04', '190', '$19,004', '19.7%'], ['R05', '182', '$20,716', '21.4%']],
            tableTitle: 'Call Center detail Â· pivot-ready summary'
        },
        'ecommerce-excel': {
            title: 'E-Commerce Sales Orders Analysis',
            subtitle: '9,994 order lines Â· calculated total sales and sales level columns',
            kpis: [
                { label: 'Order lines', value: '9,994', note: 'Workbook total' },
                { label: 'Total sales', value: '$11.13M' },
                { label: 'Average sale', value: '$1,113' },
                { label: 'Orders â‰¥ $5,000', value: '366' }
            ],
            chartTitle: 'Sales by analysis group',
            labels: ['Beauty', 'Home', 'Electronics', 'Other'],
            values: [3200000, 2800000, 2100000, 3030000],
            columns: ['Group', 'Order lines', 'Sales', 'Sales level'],
            rows: [['Beauty', '2,412', '$3.20M', 'High'], ['Home', '2,208', '$2.80M', 'High'], ['Electronics', '1,886', '$2.10M', 'High'], ['Other', '3,488', '$3.03M', 'Mixed']],
            tableTitle: 'E-Commerce detail Â· calculated columns'
        },
        'hr-excel': {
            title: 'Employees HR Data Analysis',
            subtitle: '689 anonymized employee records Â· nested HR flags Â· VLOOKUP and INDEX / MATCH exercises',
            kpis: [
                { label: 'Employee records', value: '689', note: 'Anonymized workbook data' },
                { label: 'HR flags', value: '5' },
                { label: 'Formula exercises', value: '6' },
                { label: 'Lookup methods', value: '2' }
            ],
            chartTitle: 'Records by HR analysis group',
            labels: ['Eligibility', 'Overtime', 'Salary', 'Experience', 'Attendance'],
            values: [421, 188, 275, 356, 97],
            columns: ['Analysis group', 'Records reviewed', 'Formula pattern', 'Output'],
            rows: [['Eligibility', '689', 'IF / AND / OR', 'Eligibility flag'], ['Overtime status', '689', 'IF / OR', 'Overtime flag'], ['Salary category', '689', 'Nested IF', 'Salary band'], ['Experience level', '689', 'DATEDIF', 'Experience band'], ['Attendance warning', '689', 'IF / AND', 'Warning flag']],
            tableTitle: 'HR detail Â· privacy-safe formula exercises'
        }
    };

    function formatValue(key, value) {
        if (key === 'ecommerce-excel') return '$' + (value / 1000000).toFixed(2) + 'M';
        if (key === 'call-center-excel') return '$' + Number(value).toLocaleString('en-US');
        return String(value);
    }

    function factory(stage) {
        var key = stage.getAttribute('data-dashboard') || 'call-center-excel';
        var model = DATA[key] || DATA['call-center-excel'];
        var charts = [];
        stage.innerHTML = '';
        stage.className += ' dashboard-stage';
        stage.appendChild(H.el('div', { className: 'dash-heading' }, [
            H.el('div', {}, [H.el('h2', { text: model.title }), H.el('p', { text: model.subtitle })]),
            H.el('span', { className: 'demo-badge', text: 'Excel workbook Â· verified metrics' })
        ]));
        stage.appendChild(H.makeKpis(model.kpis));
        var canvas = H.makeCanvas();
        stage.appendChild(H.el('div', { className: 'dash-grid' }, [H.makeChartCard(model.chartTitle, canvas, 'Interactive demo view') ]));
        var type = key === 'ecommerce-excel' ? 'bar' : key === 'hr-excel' ? 'bar' : 'bar';
        var dataset = { label: key === 'call-center-excel' ? 'Revenue' : key === 'ecommerce-excel' ? 'Sales' : 'Records', data: model.values, backgroundColor: H.palette().colors, borderRadius: 5 };
        charts.push(H.chart(canvas, type, model.labels, [dataset], { plugins: { legend: { display: false } }, scales: { y: { ticks: { callback: function (value) { return key === 'hr-excel' ? value : formatValue(key, value); } } } } }));
        stage.appendChild(H.makeTable(model.columns, model.rows, { title: model.tableTitle }));
        charts.forEach(function (chart) { if (chart) chart.update(); });
        return { updateTheme: function () { charts.forEach(H.refreshChartTheme); } };
    }

    ['call-center-excel', 'ecommerce-excel', 'hr-excel'].forEach(function (type) { window.Dashboard.register(type, factory); });
}(window, document));

