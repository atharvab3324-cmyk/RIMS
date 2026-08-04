const menuToggle = document.querySelector(".menu-toggle");

const sidebar = document.querySelector(".sidebar");

const overlay = document.querySelector(".sidebar-overlay");

if (menuToggle && sidebar && overlay) {

    menuToggle.addEventListener("click", () => {

        sidebar.classList.toggle("active");

        overlay.classList.toggle("active");

    });

    overlay.addEventListener("click", () => {

        sidebar.classList.remove("active");

        overlay.classList.remove("active");

    });

}
/*=========================================
        INVENTORY OVERVIEW CHART
=========================================*/

const inventoryOptions = {

    series:[{

        name:"Inventory",

        data:[280,295,300,310,318,322,328]

    }],

    chart:{

        type:'line',

        height:320,

        toolbar:{show:false}

    },

    stroke:{

        curve:'smooth',

        width:4

    },

    colors:['#2563EB'],

    xaxis:{

        categories:['Mon','Tue','Wed','Thu','Fri','Sat','Sun']

    },

    grid:{

        borderColor:'#E2E8F0'

    }

};

new ApexCharts(

    document.querySelector("#inventoryChart"),

    inventoryOptions

).render();


/*=========================================
        STOCK STATUS CHART
=========================================*/

const stockOptions={

    series:[328,12,3],

    chart:{

        type:'donut',

        height:320

    },

    labels:[

        'Available',

        'Low Stock',

        'Wastage'

    ],

    colors:[

        '#22C55E',

        '#F59E0B',

        '#EF4444'

    ],

    legend:{

        position:'bottom'

    }

};

new ApexCharts(

    document.querySelector("#stockChart"),

    stockOptions

).render();