const products = [
  // ==========================================
  // ATTA & FLOURS (Category: atta)
  // ==========================================
  {
    id: "1",
    name: "Aashirvaad Atta",
    slug: "aashirvaad-atta",
    category: { name: "Atta", slug: "atta" },
    images: ["https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcTZd8Yl9uMNXFjqVCxLz9J-OCBrcdFk5j9OjsXZofV3WIVgHgxa0fEx1It304Agx5hM_YUSrljSpWgRIPMyl79KfaSpZ0T7Pg"],
    featured: true,
    isAvailable: true,
    variants: [
      { id: "v1", label: "5kg", price: 289, mrp: 320, stock: 12 },
      { id: "v2", label: "10kg", price: 540, mrp: 620, stock: 6 }
    ]
  },
  {
    id: "2",
    name: "Fortune Chakki Fresh Atta",
    slug: "fortune-chakki-fresh-atta",
    category: { name: "Atta", slug: "atta" },
    images: ["https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcSW72Jux_6eo_98q7GeLcQJCsubF7u3hD-RjYR-36i-UGOzeIMWnGCzNaQXXr7fZexnj5MFkAaFRsfFdiO9L8wG69aqAMUbzS4bZ-FMiDYX_SoPzxMaboOS&auto=format&fit=crop"],
    featured: true,
    isAvailable: true,
    variants: [
      { id: "v1", label: "5kg", price: 265, mrp: 295, stock: 15 },
      { id: "v2", label: "10kg", price: 510, mrp: 580, stock: 8 }
    ]
  },
  {
    id: "3",
    name: "Pillsbury Chakki Fresh Atta",
    slug: "pillsbury-chakki-fresh-atta",
    category: { name: "Atta", slug: "atta" },
    images: ["https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcTvzm5OKzmR5WtgsOCiako7WBy5a6wIQZP1fBfF8L-xR-98a_-s2OjC2Vkz6Myp8xhMX_6HXiWAayqqABvfbDIoOkQWBtCqW06cWzD-h6SM1bGvFNptilBH&auto=format&fit=crop"],
    featured: false,
    isAvailable: true,
    variants: [
      { id: "v1", label: "5kg", price: 275, mrp: 310, stock: 10 }
    ]
  },
  {
    id: "4",
    name: "Rajdhani Besan",
    slug: "rajdhani-besan",
    category: { name: "Atta", slug: "atta" },
    images: ["https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcQwXP5GGtmlv018qpxQb6avEzHiytxTFXdiVfrByL-aQPqpGjR1_0eXUtZDWkebnsbLmmYljSOlY_TK-F_r4iYi0wkI-H1ospOl_OdGZ4-G2nt7d38Xw3TkSg&auto=format&fit=crop"],
    featured: false,
    isAvailable: true,
    variants: [
      { id: "v1", label: "500g", price: 58, mrp: 65, stock: 40 },
      { id: "v2", label: "1kg", price: 110, mrp: 130, stock: 25 }
    ]
  },
  {
    id: "5",
    name: "Organic Tattva Wheat Atta",
    slug: "organic-tattva-wheat-atta",
    category: { name: "Atta", slug: "atta" },
    images: ["https://encrypted-tbn2.gstatic.com/shopping?q=tbn:ANd9GcQj0NL33GrS7hi2z1vdr6cCIlsV55XzeFD9NdafVX3vdAluOwxS5OMxOICirl9a8v6FQe3qX4DPql11EKViqJNckphu6LWH&auto=format&fit=crop"],
    featured: true,
    isAvailable: true,
    variants: [
      { id: "v1", label: "1kg", price: 85, mrp: 95, stock: 14 },
      { id: "v2", label: "5kg", price: 399, mrp: 440, stock: 5 }
    ]
  },
  {
    id: "6",
    name: "Aashirvaad Select Sharbati Atta",
    slug: "aashirvaad-select-sharbati-atta",
    category: { name: "Atta", slug: "atta" },
    images: ["https://encrypted-tbn3.gstatic.com/shopping?q=tbn:ANd9GcRp4s77gHusO8CDQ70dXqlk1R8QkxbiLFPxyrkORxZn74ZO6gqs-r5trM2QH9q9DegrbSvwQDtD7bRLkgLHQBtEUCbHgNJQ39UrqQvknf6iJcYgr4gTPO8rqg&auto=format&fit=crop"],
    featured: true,
    isAvailable: true,
    variants: [
      { id: "v1", label: "5kg", price: 310, mrp: 345, stock: 18 }
    ]
  },
  {
    id: "7",
    name: "24 Mantra Organic Ragi Flour",
    slug: "24-mantra-organic-ragi-flour",
    category: { name: "Atta", slug: "atta" },
    images: ["https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcQBVuIrksJx_gTubqhZ8sY9QVLDlsuBBaAUgXGHsI_n3JO_N9Q-14WNZ5K-iOoVp68SThf15saHPxhQ1PZK0aFL8QXf4swJ815vSvn4CEbqRM7z0ApGSxjnsQ&auto=format&fit=crop"],
    featured: false,
    isAvailable: true,
    variants: [
      { id: "v1", label: "500g", price: 68, mrp: 75, stock: 15 }
    ]
  },
  {
    id: "8",
    name: "Nature Fresh Sampoorna Atta",
    slug: "nature-fresh-sampoorna-atta",
    category: { name: "Atta", slug: "atta" },
    images: ["https://encrypted-tbn3.gstatic.com/shopping?q=tbn:ANd9GcTGrjsSL66UMpzAoHN1KEGg21ATu3gKL_slVRVApVQ4tkacgvCOOFvzjDNg303mIgWr1diQWB4xYu9HqK40YqSbOazdUaBe3c-S8qzbWl-JHVhslW9d8liREw&auto=format&fit=crop"],
    featured: false,
    isAvailable: true,
    variants: [
      { id: "v1", label: "5kg", price: 250, mrp: 280, stock: 22 }
    ]
  },
  {
    id: "41",
    name: "Pillsbury Chakki Fresh Atta",
    slug: "pillsbury-chakki-fresh-atta-5kg",
    category: { name: "Atta", slug: "atta" },
    images: ["https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcRhxW5rBhlKzg1794LRaCGGKJ4PMXt_ByFBT9CEKgVeqQtqy05OmadHWLuOGy_t1yRDtKdC6d2tuSeywc1rF8FQfWPt0I8m--QeWd6hGSzQXg4rMDJ-Dp_T"],
    featured: false,
    isAvailable: true,
    variants: [
      { id: "v1", label: "5kg", price: 242, mrp: 256, stock: 24 },
      { id: "v2", label: "1kg", price: 49, mrp: 52, stock: 35 }
    ]
  },

  // ==========================================
  // DAIRY & EGGS (Category: dairy)
  // ==========================================
  {
    id: "9",
    name: "Amul Taaza Milk",
    slug: "amul-taaza-milk",
    category: { name: "Dairy", slug: "dairy" },
    images: ["https://images.unsplash.com/photo-1550583724-b2692b85b150?q=80&w=600&auto=format&fit=crop"],
    featured: true,
    isAvailable: true,
    variants: [
      { id: "v1", label: "500ml", price: 28, mrp: 32, stock: 20 },
      { id: "v2", label: "1L", price: 56, mrp: 62, stock: 10 }
    ]
  },
  {
    id: "10",
    name: "Amul Salted Butter",
    slug: "amul-salted-butter",
    category: { name: "Dairy", slug: "dairy" },
    images: ["https://encrypted-tbn2.gstatic.com/shopping?q=tbn:ANd9GcTcHa1wK0QP6USdWN1cfk-etq9xkUu7_i4aIx0Qq23BB4DpLeSkGncNArV65k5h0ZyWSg8Si-1SRG8rAMdJ_A2mVew97D79FvfbFBHDIxfCab09RsAu_CRqxw&auto=format&fit=crop"],
    featured: true,
    isAvailable: true,
    variants: [
      { id: "v1", label: "100g", price: 56, mrp: 60, stock: 45 },
      { id: "v2", label: "500g", price: 265, mrp: 275, stock: 15 }
    ]
  },
  {
    id: "11",
    name: "Mother Dairy Malai Paneer",
    slug: "mother-dairy-malai-paneer",
    category: { name: "Dairy", slug: "dairy" },
    images: ["https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcT7Nyif-KUH-3KgHq73K8gtUURt01arDk1Mqy5ZTMdSCyMbWKz16NaAokyRdC7vQI2CO18h97bPPmCOLLOkYievNKhmNIgf&auto=format&fit=crop"],
    featured: true,
    isAvailable: true,
    variants: [
      { id: "v1", label: "200g", price: 92, mrp: 100, stock: 25 },
      { id: "v2", label: "400g", price: 180, mrp: 195, stock: 12 }
    ]
  },
  {
    id: "12",
    name: "Amul Masti Buttermilk",
    slug: "amul-masti-buttermilk",
    category: { name: "Dairy", slug: "dairy" },
    images: ["https://images.unsplash.com/photo-1563636619-e9143da7973b?q=80&w=600&auto=format&fit=crop"],
    featured: false,
    isAvailable: true,
    variants: [
      { id: "v1", label: "200ml", price: 15, mrp: 15, stock: 60 }
    ]
  },
  {
    id: "13",
    name: "Amul Pure Ghee",
    slug: "amul-pure-ghee",
    category: { name: "Dairy", slug: "dairy" },
    images: ["https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?q=80&w=600&auto=format&fit=crop"],
    featured: true,
    isAvailable: true,
    variants: [
      { id: "v1", label: "500ml", price: 335, mrp: 360, stock: 14 },
      { id: "v2", label: "1L", price: 660, mrp: 700, stock: 20 }
    ]
  },
  {
    id: "14",
    name: "Epigamia Greek Yogurt",
    slug: "epigamia-greek-yogurt",
    category: { name: "Dairy", slug: "dairy" },
    images: ["https://images.unsplash.com/photo-1488477181946-6428a0291777?q=80&w=600&auto=format&fit=crop"],
    featured: false,
    isAvailable: true,
    variants: [
      { id: "v1", label: "90g", price: 45, mrp: 50, stock: 18 }
    ]
  },
  {
    id: "15",
    name: "Amul Cheese Slices",
    slug: "amul-cheese-slices",
    category: { name: "Dairy", slug: "dairy" },
    images: ["https://images.unsplash.com/photo-1608686207856-001b95cf60ca?q=80&w=600&auto=format&fit=crop"],
    featured: true,
    isAvailable: true,
    variants: [
      { id: "v1", label: "200g", price: 135, mrp: 150, stock: 22 }
    ]
  },
  {
    id: "16",
    name: "Fresh Table Eggs",
    slug: "fresh-table-eggs",
    category: { name: "Dairy", slug: "dairy" },
    images: ["https://images.unsplash.com/photo-1516448620398-c5f44bf9f441?q=80&w=600&auto=format&fit=crop"],
    featured: false,
    isAvailable: true,
    variants: [
      { id: "v1", label: "6 pcs", price: 48, mrp: 55, stock: 30 },
      { id: "v2", label: "30 pcs", price: 210, mrp: 250, stock: 10 }
    ]
  },
  {
    id: "42",
    name: "Amul Pasteurised Butter",
    slug: "amul-pasteurised-butter",
    category: { name: "Dairy", slug: "dairy" },
    images: [],
    featured: true,
    isAvailable: true,
    variants: [
      { id: "v1", label: "500g", price: 230, mrp: 230, stock: 18 },
      { id: "v2", label: "100g", price: 60, mrp: 66, stock: 40 }
    ]
  },

  // ==========================================
  // SNACKS & COOKIES (Category: snacks)
  // ==========================================
  {
    id: "17",
    name: "Parle-G Biscuits",
    slug: "parle-g-biscuits",
    category: { name: "Snacks", slug: "snacks" },
    images: ["https://m.media-amazon.com/images/I/51Cnq64e3wL.jpg"],
    featured: false,
    isAvailable: true,
    variants: [
      { id: "v1", label: "100g", price: 10, mrp: 12, stock: 50 },
      { id: "v2", label: "250g", price: 24, mrp: 28, stock: 35 }
    ]
  },
  {
    id: "18",
    name: "Lay's Magic Masala",
    slug: "lays-magic-masala",
    category: { name: "Snacks", slug: "snacks" },
    images: ["https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcR4u9U2hFYSXz_NVuoO5AzXjOhwIdBPJTy4qYjavhxeIrXHJ53t5D9rUvzMpWFtL2kj5cTY2ELGYUDpQjpokqIvVW3BJDyrNvPgpfxBxciTT9yELRaDm_Qut9E&auto=format&fit=crop"],
    featured: true,
    isAvailable: true,
    variants: [
      { id: "v1", label: "52g", price: 20, mrp: 25, stock: 30 }
    ]
  },
  {
    id: "19",
    name: "Britannia Good Day Cashew",
    slug: "britannia-good-day-cashew",
    category: { name: "Snacks", slug: "snacks" },
    images: ["https://m.media-amazon.com/images/I/61DCuMSaVLL.jpg&auto=format&fit=crop"],
    featured: true,
    isAvailable: true,
    variants: [
      { id: "v1", label: "200g", price: 35, mrp: 40, stock: 45 }
    ]
  },
  {
    id: "20",
    name: "Haldiram's Aloo Bhujia",
    slug: "haldirams-aloo-bhujia",
    category: { name: "Snacks", slug: "snacks" },
    images: ["https://encrypted-tbn2.gstatic.com/shopping?q=tbn:ANd9GcTz-ZfYDsfvUnCsiI51DLu2LIzp0b00yd0NtgFEyex_Xzo1fRlyixYZzZBKpBvdqUkdxZjTi5d92IDWbKYE4d8_1qigmLdf&auto=format&fit=crop"],
    featured: true,
    isAvailable: true,
    variants: [
      { id: "v1", label: "150g", price: 42, mrp: 50, stock: 40 },
      { id: "v2", label: "350g", price: 95, mrp: 110, stock: 20 }
    ]
  },
  {
    id: "21",
    name: "Kurkure Masala Munch",
    slug: "kurkure-masala-munch",
    category: { name: "Snacks", slug: "snacks" },
    images: ["https://encrypted-tbn2.gstatic.com/shopping?q=tbn:ANd9GcQzqToEqsWJEwZe-MIiagD-hmfIpigGX8bhHgNQec9w2dZjVqyvMw008JukoVSO53HbztcSuDJrglTGOtfi9RoYrN4zdW1YEQDK3zS9E4E&auto=format&fit=crop"],
    featured: false,
    isAvailable: true,
    variants: [
      { id: "v1", label: "80g", price: 20, mrp: 20, stock: 35 }
    ]
  },
  {
    id: "22",
    name: "Maggi 2-Minute Noodles",
    slug: "maggi-2-minute-noodles",
    category: { name: "Snacks", slug: "snacks" },
    images: ["https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcQmEHBZMwQXjvZ_z17GjsH1W5O7FJ5A_4yf_iU9Wj9DFr_Ny3KdR5JJTyQX05EqxNnT3id66kHLyI97BAJjIBMzRNYb6oW9FF5Tewc129Bl5nuY3QwAxs_29ig&auto=format&fit=crop"],
    featured: true,
    isAvailable: true,
    variants: [
      { id: "v1", label: "70g", price: 14, mrp: 14, stock: 100 },
      { id: "v2", label: "280g", price: 54, mrp: 56, stock: 40 }
    ]
  },
  {
    id: "23",
    name: "Cadbury Dairy Milk Silk",
    slug: "cadbury-dairy-milk-silk",
    category: { name: "Snacks", slug: "snacks" },
    images: ["https://cdn.grofers.com/da/cms-assets/cms/product/rc-upload-1771553348655-301.jpg"],
    featured: true,
    isAvailable: true,
    variants: [
      { id: "v1", label: "60g", price: 75, mrp: 80, stock: 25 }
    ]
  },
  {
    id: "24",
    name: "Hide & Seek Choco Cookies",
    slug: "hide-and-seek-choco-cookies",
    category: { name: "Snacks", slug: "snacks" },
    images: ["https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcQjPXfILNwOYJXLCo1Z2gujH0kA2zuovEifQ0dyAmzSPDULXSw0YiFgzonMLkhoARwmENzooY5TsJKEfNT_pSwW1kylnwTQDE7GXP64V__ieFMY63dDkFOiDg&auto=format&fit=crop"],
    featured: false,
    isAvailable: true,
    variants: [
      { id: "v1", label: "120g", price: 38, mrp: 45, stock: 30 }
    ]
  },
  {
    id: "43",
    name: "Britannia Good Day Cashew Cookies",
    slug: "britannia-good-day-cashew-cookies",
    category: { name: "Snacks", slug: "snacks" },
    images: ["https://encrypted-tbn3.gstatic.com/shopping?q=tbn:ANd9GcT-uSz_61ZpclHIol6X-8xIeASpBBmDBXGjIQER9i_pwRMOI0JWh-tNVSbwQTlik3C7y7fAllNMyDDsItB1mxBaQI1fdiqDCsdwfwxzXG4yT_Kr3KEfsFcUnOk6"],
    featured: false,
    isAvailable: true,
    variants: [
      { id: "v1", label: "200g", price: 33, mrp: 36, stock: 45 }
    ]
  },

  // ==========================================
  // EDIBLE OILS & GHEE (Category: oil)
  // ==========================================
  {
    id: "25",
    name: "Fortune Sunflower Oil",
    slug: "fortune-sunflower-oil",
    category: { name: "Oil", slug: "oil" },
    images: ["https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?q=80&w=600&auto=format&fit=crop"],
    featured: true,
    isAvailable: true,
    variants: [
      { id: "v1", label: "1L", price: 145, mrp: 170, stock: 18 },
      { id: "v2", label: "5L", price: 699, mrp: 760, stock: 7 }
    ]
  },
  {
    id: "26",
    name: "Fortune Kachi Ghani Mustard Oil",
    slug: "fortune-kachi-ghani-mustard-oil",
    category: { name: "Oil", slug: "oil" },
    images: ["https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcRKHGz8tiOUERYDvzd9TEXlE47zfZ6WTn5cUPmJoBV_divwIfEApUvWpV20Infc9GcQ7D4xmgOhHuaJpqEpVBNYc1mOPZGAVXClAmRGqNKj0w46B6tYBsvYbQ&auto=format&fit=crop"],
    featured: true,
    isAvailable: true,
    variants: [
      { id: "v1", label: "1L", price: 165, mrp: 185, stock: 24 }
    ]
  },
  {
    id: "27",
    name: "Saffola Gold Refined Oil",
    slug: "saffola-gold-refined-oil",
    category: { name: "Oil", slug: "oil" },
    images: ["https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcR6YvDqdKqfDPIVXU--SbpvgVBMrgUknqIyjk8m7_KIdl4zvA4ZLOMUcLBSpa6IaKB7n2tyqVbuExFMQvAWPOOMFDuUR5kN_w&auto=format&fit=crop"],
    featured: true,
    isAvailable: true,
    variants: [
      { id: "v1", label: "1L", price: 180, mrp: 210, stock: 15 },
      { id: "v2", label: "5L", price: 875, mrp: 995, stock: 5 }
    ]
  },
  {
    id: "28",
    name: "Dhara Sunflower Refined Oil",
    slug: "dhara-sunflower-refined-oil",
    category: { name: "Oil", slug: "oil" },
    images: ["https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcTWXYX3tsGcPOji4Mpy-kZEcOOGujLFZ4JoG5a2sYXWpDNi-GsKKJfLiuXH0b7QHGcojlpNAXeaIYb4YKhd4AcuD1jQa8kj&auto=format&fit=crop"],
    featured: false,
    isAvailable: true,
    variants: [
      { id: "v1", label: "1L", price: 150, mrp: 175, stock: 14 }
    ]
  },
  {
    id: "29",
    name: "Figaro Pure Olive Oil",
    slug: "figaro-pure-olive-oil",
    category: { name: "Oil", slug: "oil" },
    images: ["https://m.media-amazon.com/images/I/415qRPvN-RL.jpg&auto=format&fit=crop"],
    featured: false,
    isAvailable: true,
    variants: [
      { id: "v1", label: "250ml", price: 320, mrp: 350, stock: 8 },
      { id: "v2", label: "1L", price: 999, mrp: 1200, stock: 4 }
    ]
  },
  {
    id: "30",
    name: "Dalda Vanaspati Ghee",
    slug: "dalda-vanaspati-ghee",
    category: { name: "Oil", slug: "oil" },
    images: ["https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcSpHHFueCp2yZwnvW2MSZEK00YrEv-HgFuMo7_WsHJrq6Qx1mc378yL2s2pgJlAwwaDYtytg2JLtkWImPSvbQDCMvJqfo-aRw&auto=format&fit=crop"],
    featured: false,
    isAvailable: true,
    variants: [
      { id: "v1", label: "1L", price: 130, mrp: 150, stock: 20 }
    ]
  },
  {
    id: "31",
    name: "Patanjali Kachi Ghani Oil",
    slug: "patanjali-kachi-ghani-oil",
    category: { name: "Oil", slug: "oil" },
    images: ["https://m.media-amazon.com/images/I/71rS-6UJdXL.jpg&auto=format&fit=crop"],
    featured: false,
    isAvailable: true,
    variants: [
      { id: "v1", label: "1L", price: 160, mrp: 175, stock: 30 }
    ]
  },
  {
    id: "32",
    name: "Fortune Rice Bran Oil",
    slug: "fortune-rice-bran-oil",
    category: { name: "Oil", slug: "oil" },
    images: ["https://encrypted-tbn2.gstatic.com/shopping?q=tbn:ANd9GcTM6Q1c4LOjHmUc4k84r_NlxybtK7KSHNSaHeKy6sAp1WQioY0KASsNBoyRf40cKc_p21VJk0qiHnfOa9YCZTYmwZ1aJBrC2g&auto=format&fit=crop"],
    featured: false,
    isAvailable: true,
    variants: [
      { id: "v1", label: "1L", price: 155, mrp: 180, stock: 16 }
    ]
  },
  {
    id: "44",
    name: "Fortune Sunlite Refined Sunflower Oil",
    slug: "fortune-sunlite-refined-sunflower-oil",
    category: { name: "Oil", slug: "oil" },
    images: ["https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcR8MfMvA7aPReqZaTAl-ZG3k1lTWpG8UEdRldBLSHrruEGAvkVPGv-tS3IwyTjfMo8VufZw7mNgY03hsK4v-YWmPq6gJ1UFSfiu0CAoM063sbV-OvmhhQY-"],
    featured: false,
    isAvailable: true,
    variants: [
      { id: "v1", label: "1L", price: 182, mrp: 230, stock: 22 },
      { id: "v2", label: "500ml", price: 60, mrp: 68, stock: 30 }
    ]
  },

  // ==========================================
  // COLD DRINKS & BEVERAGES (Category: cold-drinks)
  // ==========================================
  {
    id: "33",
    name: "Sprite Cold Drink",
    slug: "sprite-cold-drink",
    category: { name: "Cold Drinks", slug: "cold-drinks" },
    images: ["https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcSspWK6eCjnUuu2TFktR00U-jgJJGTx1Yc4zYViAxoLph7kcTejPdUsu-Vb8sUq6HG_RY7OVkhEwmeTL7BDP_1UwWk05x-nm0lvYvoH19LA&auto=format&fit=crop"],
    featured: false,
    isAvailable: true,
    variants: [
      { id: "v1", label: "750ml", price: 40, mrp: 45, stock: 25 },
      { id: "v2", label: "2L", price: 95, mrp: 110, stock: 12 }
    ]
  },
  {
    id: "34",
    name: "Coca-Cola",
    slug: "coca-cola",
    category: { name: "Cold Drinks", slug: "cold-drinks" },
    images: ["https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcQd6tYKC11nYD4genU9ROuIdy43jgri4OPxcUacata4iotuBowMHAytGJ78Akdu9NAdx6hd9_Ow3nqgt_DATLSZblOs0bFDAnz25ZvJQ44&auto=format&fit=crop"],
    featured: true,
    isAvailable: true,
    variants: [
      { id: "v1", label: "250ml", price: 20, mrp: 20, stock: 40 },
      { id: "v2", label: "750ml", price: 40, mrp: 45, stock: 30 }
    ]
  },
  {
    id: "35",
    name: "Thums Up",
    slug: "thums-up",
    category: { name: "Cold Drinks", slug: "cold-drinks" },
    images: ["https://encrypted-tbn3.gstatic.com/shopping?q=tbn:ANd9GcTW1QUeKqDmGGjf9Z7loCo6LHd1G6Ydt4vXOZK0auTJyDohbuW8kJnzWvHCiWxqQHMc9rJzHkGY7sTpz2u6JsnflWxoH1NRWSyhucFWvKyyvyGkGCITx8RQYg&auto=format&fit=crop"],
    featured: true,
    isAvailable: true,
    variants: [
      { id: "v1", label: "750ml", price: 40, mrp: 45, stock: 35 },
      { id: "v2", label: "2L", price: 95, mrp: 110, stock: 15 }
    ]
  },
  {
    id: "36",
    name: "Maaza Mango Drink",
    slug: "maaza-mango-drink",
    category: { name: "Cold Drinks", slug: "cold-drinks" },
    images: ["https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcRML3z6ece-Tdsa7IoYMtD6vBcYZ6Y6nZAnbrMP8c_oUddiZgSqi9wRkoMjpur14AHqhE56MAwZiOdaDehH0sBGyBwYzQF-NZwl06kePJV_e4mIK7GZaYOX&auto=format&fit=crop"],
    featured: true,
    isAvailable: true,
    variants: [
      { id: "v1", label: "600ml", price: 38, mrp: 42, stock: 24 },
      { id: "v2", label: "1.2L", price: 70, mrp: 75, stock: 18 }
    ]
  },
  {
    id: "37",
    name: "Red Bull Energy Drink",
    slug: "red-bull-energy-drink",
    category: { name: "Cold Drinks", slug: "cold-drinks" },
    images: ["https://encrypted-tbn2.gstatic.com/shopping?q=tbn:ANd9GcQh_EUPw1Q_b94apmZaZmDb9rik9tXfgyzVUeIWMJThvqwTIWslmNMEftX04OI7616Bg-X8YIk5_WnjiPGws2kMv-wYG9Yk-KAZGVJ1qO3YGp5HKCU6HtzheA&auto=format&fit=crop"],
    featured: false,
    isAvailable: true,
    variants: [
      { id: "v1", label: "250ml", price: 120, mrp: 125, stock: 50 }
    ]
  },
  {
    id: "38",
    name: "Bisleri Mineral Water",
    slug: "bisleri-mineral-water",
    category: { name: "Cold Drinks", slug: "cold-drinks" },
    images: ["https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcRt5xktt_aZidPO4RVYTTwCGAhcLyIDUyD5ZLXOniPYi1tDhWq0L_cQf711RUFDNxU_Guc378RlxeXv4WE8ZlDC9HKnOAJKLZpjM-R31KcnA9qmaaQMeB0r260K&auto=format&fit=crop"],
    featured: false,
    isAvailable: true,
    variants: [
      { id: "v1", label: "500ml", price: 10, mrp: 10, stock: 100 },
      { id: "v2", label: "1L", price: 20, mrp: 20, stock: 80 }
    ]
  },
  {
    id: "39",
    name: "Real Mixed Fruit Juice",
    slug: "real-mixed-fruit-juice",
    category: { name: "Cold Drinks", slug: "cold-drinks" },
    images: ["https://encrypted-tbn2.gstatic.com/shopping?q=tbn:ANd9GcQ9c8jlbjEwrwvRrduDHsNjlzx4ztoSSrgYR6fS6HRyrYoQ7cFvTCtN-B_n9hVKPJMz-w8uhUBdLnM4YSghq5fGepZHGBJYocFT8i3jkoVmKD6WJCkPSvoriuM&auto=format&fit=crop"],
    featured: false,
    isAvailable: true,
    variants: [
      { id: "v1", label: "1L", price: 115, mrp: 130, stock: 15 }
    ]
  },
  {
    id: "40",
    name: "Paper Boat Aam Panna",
    slug: "paper-boat-aam-panna",
    category: { name: "Cold Drinks", slug: "cold-drinks" },
    images: ["https://encrypted-tbn3.gstatic.com/shopping?q=tbn:ANd9GcSJmIzMsEMXpMln2KZcJEf2YNn8N46AoeHliRflQ_Ftg4AVAVQSO688qKfj2p94ReTxLVq2TqDcIHB7SXOG-p5b9S00twJiGXFnajKhUYVTqiKoN8yqlxV2&auto=format&fit=crop"],
    featured: false,
    isAvailable: true,
    variants: [
      { id: "v1", label: "200ml", price: 32, mrp: 35, stock: 40 }
    ]
  },
  {
    id: "45",
    name: "Coca-Cola Original Taste",
    slug: "coca-cola-original-taste",
    category: { name: "Cold Drinks", slug: "cold-drinks" },
    images: ["https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcQG0_0S0oJ-szJohFD0qLY9YRrcjZ2t0M4ZUy-WuhArfdoEEjpBl75RjsXaZ90vMa_3HzzweVaq_ssciicVaJG6-hpoumiOrb-tBrleEvW_Q1bG14VpGGyuyw"],
    featured: true,
    isAvailable: true,
    variants: [
      { id: "v1", label: "750ml", price: 38, mrp: 40, stock: 50 }
    ]
  }
];

export default products;