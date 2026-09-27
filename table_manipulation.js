
const numColumns = document.querySelectorAll('#data-table thead th').length;

// SORTING
const columnDefs = [
    {
    targets: 0,
    render: function (data, type, row) {
        if (type === 'sort') {
        const match = data.match(/^\((\d+)\)/);
        let group, num;

        if (match) {
            group = 0;
            num = parseInt(match[1], 10);
        } else if (data.includes('/')) {
            group = 2;
            num = 0;
        } else {
            group = 1;
            num = 0;
        }

        const paddedNum = String(num).padStart(10, '0');
        return `${group}_${paddedNum}_${data}`;
        }
        return data;
    }
    }
];
// Automatically add a Name-column tiebreak to every OTHER column
for (let i = 1; i < numColumns; i++) {
    columnDefs.push({ targets: i, orderData: [i, 0] });
}

$.fn.dataTable.ext.search.push(function (settings, data, dataIndex) {
    const row = settings.aoData[dataIndex].nTr;

    // Group 1: Publication status
    const showPublished = document.getElementById('show-published').checked;
    const showUnpublished = document.getElementById('show-unpublished').checked;
    const isPublished = row.getAttribute('model-published') !== 'false';

    const passesPublication =
    (showPublished && isPublished) ||
    (showUnpublished && !isPublished);
    // Neither ticked -> both conditions false -> passesPublication is false -> row hidden

    // Group 2: Observation method
    const showRadar = document.getElementById('show-radar').checked;
    const showSpacecraft = document.getElementById('show-spacecraft').checked;
    const isRadar = row.getAttribute('radar-observed') === 'true';
    const isSpacecraft = row.getAttribute('spacecraft-observed') === 'true';

    const passesObservation =
    (showRadar && isRadar) ||
    (showSpacecraft && isSpacecraft);

    return passesPublication && passesObservation;
});

const table = new DataTable('#data-table', {
    pageLength: 25,
    columnDefs: columnDefs,
    dom: 'B',   // 'B' puts the button toolbar above the table
    buttons: [
        {
            extend: 'colvis',
            text: 'Show/Hide Columns'
        }
    ],
});

['show-published', 'show-unpublished', 'show-radar', 'show-spacecraft'].forEach(id => {
    document.getElementById(id).addEventListener('change', function () {
    table.draw();
    });
});