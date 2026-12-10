package com.kaladarshan.config;

import com.kaladarshan.model.Artisan;
import com.kaladarshan.model.Coupon;
import com.kaladarshan.model.CraftCategory;
import com.kaladarshan.model.EcoScore;
import com.kaladarshan.model.OwnershipEvent;
import com.kaladarshan.model.PartnerShop;
import com.kaladarshan.model.Product;
import com.kaladarshan.model.Review;
import com.kaladarshan.repository.ArtisanRepository;
import com.kaladarshan.repository.CouponRepository;
import com.kaladarshan.repository.OwnershipEventRepository;
import com.kaladarshan.repository.PartnerShopRepository;
import com.kaladarshan.repository.ProductRepository;
import com.kaladarshan.repository.ReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Populates the H2 database with realistic Indian handicraft catalog data on startup when empty.
 */
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final ArtisanRepository artisanRepository;
    private final ProductRepository productRepository;
    private final OwnershipEventRepository ownershipEventRepository;
    private final ReviewRepository reviewRepository;
    private final PartnerShopRepository partnerShopRepository;
    private final CouponRepository couponRepository;

    @Override
    @Transactional
    public void run(String... args) {
        if (artisanRepository.count() > 0) {
            return;
        }

        List<Artisan> artisans = seedArtisans();
        List<Product> products = seedProducts(artisans);
        seedOwnershipEvents(products);
        seedReviews(products);
        seedPartnerShops();
        seedCoupons();
    }

    private List<Artisan> seedArtisans() {
        List<Artisan> artisans = List.of(
                Artisan.builder()
                        .name("Ramesh Kumawat")
                        .email("ramesh.kumawat@kaladarshan.in")
                        .city("Jaipur")
                        .state("Rajasthan")
                        .latitude(26.9124)
                        .longitude(75.7873)
                        .craft("Jaipur Blue Pottery")
                        .story("Third-generation potter firing quartz-based lead-free glazes with cobalt and copper oxides in Jaipur's Sanganer kilns.")
                        .yearsOfExperience(28)
                        .verified(true)
                        .build(),
                Artisan.builder()
                        .name("Meera Devi")
                        .email("meera.devi@kaladarshan.in")
                        .city("Varanasi")
                        .state("Uttar Pradesh")
                        .latitude(25.3176)
                        .longitude(82.9739)
                        .craft("Banarasi Silk Handloom")
                        .story("Master weaver preserving kadhua and real zari brocade techniques on pit looms along the ghats of Varanasi.")
                        .yearsOfExperience(24)
                        .verified(true)
                        .build(),
                Artisan.builder()
                        .name("Karthik Acharya")
                        .email("karthik.acharya@kaladarshan.in")
                        .city("Bengaluru")
                        .state("Karnataka")
                        .latitude(12.9716)
                        .longitude(77.5946)
                        .craft("Channapatna Lacquerware & Sandalwood Carving")
                        .story("Carves sustainably harvested Wrightia tinctoria and sandalwood with natural vegetable-dye lac finishes.")
                        .yearsOfExperience(19)
                        .verified(true)
                        .build(),
                Artisan.builder()
                        .name("Ananya Chatterjee")
                        .email("ananya.chatterjee@kaladarshan.in")
                        .city("Kolkata")
                        .state("West Bengal")
                        .latitude(22.5726)
                        .longitude(88.3639)
                        .craft("Kantha Stitch & Terracotta Craft")
                        .story("Leads a rural women's collective in Birbhum and Kumartuli crafting heirloom Kantha textiles and river-clay vessels.")
                        .yearsOfExperience(16)
                        .verified(true)
                        .build(),
                Artisan.builder()
                        .name("Sundararajan Sthapati")
                        .email("sundar.sthapati@kaladarshan.in")
                        .city("Chennai")
                        .state("Tamil Nadu")
                        .latitude(13.0827)
                        .longitude(80.2707)
                        .craft("Chola Bronze Lost-Wax Casting")
                        .story("Practices the sacred Madhuchista Vidhana lost-wax casting tradition inherited from Swamimalai temple sculptors.")
                        .yearsOfExperience(32)
                        .verified(true)
                        .build(),
                Artisan.builder()
                        .name("Zarina Sheikh")
                        .email("zarina.sheikh@kaladarshan.in")
                        .city("Lucknow")
                        .state("Uttar Pradesh")
                        .latitude(26.8467)
                        .longitude(80.9462)
                        .craft("Awadhi Chikankari & Zardozi")
                        .story("Trains 45 women embroiderers in Chowk in fine shadow-work tepchi, murri, and phanda stitches on mulmul cotton.")
                        .yearsOfExperience(21)
                        .verified(true)
                        .build(),
                Artisan.builder()
                        .name("Vikramaditya Joshi")
                        .email("vikram.joshi@kaladarshan.in")
                        .city("Mumbai")
                        .state("Maharashtra")
                        .latitude(19.0760)
                        .longitude(72.8777)
                        .craft("Warli Tribal & Contemporary Folk Art")
                        .story("Creates rhythmic geometric narratives using rice-paste pigments and natural earth hues on hand-primed canvas.")
                        .yearsOfExperience(15)
                        .verified(true)
                        .build(),
                Artisan.builder()
                        .name("Fatima Begum")
                        .email("fatima.begum@kaladarshan.in")
                        .city("Delhi")
                        .state("Delhi")
                        .latitude(28.6139)
                        .longitude(77.2090)
                        .craft("Kundan & Meenakari Silver Jewelry")
                        .story("Crafts heirloom sterling silver ornaments accented with hand-fired vitreous enamel and uncut polki stones.")
                        .yearsOfExperience(22)
                        .verified(true)
                        .build(),
                Artisan.builder()
                        .name("Syed Mohammed Quadri")
                        .email("syed.quadri@kaladarshan.in")
                        .city("Hyderabad")
                        .state("Telangana")
                        .latitude(17.3850)
                        .longitude(78.4867)
                        .craft("Bidriware Silver Inlay")
                        .story("Specializes in zinc-copper alloy vessels inlaid with pure silver wire and blackened with historic Bidar fort soil.")
                        .yearsOfExperience(29)
                        .verified(true)
                        .build(),
                Artisan.builder()
                        .name("Priya Nair")
                        .email("priya.nair@kaladarshan.in")
                        .city("Kochi")
                        .state("Kerala")
                        .latitude(9.9312)
                        .longitude(76.2673)
                        .craft("Aranmula Metal Mirror & Rosewood Carving")
                        .story("Combines traditional Kerala bell-metal polishing and sustainably sourced rosewood joinery for architectural accents.")
                        .yearsOfExperience(14)
                        .verified(true)
                        .build(),
                Artisan.builder()
                        .name("Harishankar Mahapatra")
                        .email("hari.mahapatra@kaladarshan.in")
                        .city("Bhubaneswar")
                        .state("Odisha")
                        .latitude(20.2961)
                        .longitude(85.8245)
                        .craft("Pattachitra & Dokra Brass Art")
                        .story("Paints Raghurajpur palm-leaf and tussar Pattachitra scrolls using mineral stones, conch shell white, and lampblack.")
                        .yearsOfExperience(27)
                        .verified(true)
                        .build(),
                Artisan.builder()
                        .name("Gauri Kulkarni")
                        .email("gauri.kulkarni@kaladarshan.in")
                        .city("Pune")
                        .state("Maharashtra")
                        .latitude(18.5204)
                        .longitude(73.8567)
                        .craft("Paithani Handloom & Copperware")
                        .story("Weaves shimmering peacock-motif Paithani stoles and restores heritage hammered tambat copper kitchenware.")
                        .yearsOfExperience(18)
                        .verified(true)
                        .build()
        );
        return artisanRepository.saveAll(artisans);
    }

    private List<Product> seedProducts(List<Artisan> artisans) {
        LocalDateTime baseTime = LocalDateTime.now().minusDays(45);
        List<Product> products = new ArrayList<>();

        // 1-5: POTTERY
        products.add(buildProduct(artisans.get(0), "Jaipur Cobalt Lotus Blue Pottery Vase",
                "Hand-thrown quartz paste vase painted with Persian-inspired turquoise and cobalt lotus arabesques, glazed without lead.",
                CraftCategory.POTTERY, "2450.00", "2950.00", 14, "Quartz stone powder, fuller's earth, cobalt oxide glaze",
                "26 cm x 14 cm", "Wipe gently with a dry or slightly damp cloth; avoid abrasive scrubbers.", 18, EcoScore.A,
                "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=800&q=80",
                baseTime.plusDays(1)));
        products.add(buildProduct(artisans.get(3), "Kumartuli River-Clay Terracotta Tea Kettle Set",
                "Unglazed black-burnished terracotta kettle with four matching kulhads that naturally infuse an earthy aroma.",
                CraftCategory.POTTERY, "1650.00", "1990.00", 18, "Alluvial Ganges clay, natural mica slip",
                "22 cm x 16 cm", "Rinse with warm water only; never use synthetic dish soap on porous clay.", 14, EcoScore.A,
                "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=800&q=80",
                baseTime.plusDays(2)));
        products.add(buildProduct(artisans.get(0), "Sanganer Emerald Floral Ceramic Serving Platter",
                "Wide ceremonial platter hand-painted with Mughal marigold borders and finished in food-safe vitreous glaze.",
                CraftCategory.POTTERY, "3100.00", "3600.00", 9, "Crushed quartz, borax glaze, mineral pigments",
                "34 cm diameter", "Hand wash with mild soap and soft sponge; not microwave safe.", 22, EcoScore.B,
                "https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=800&q=80",
                baseTime.plusDays(3)));
        products.add(buildProduct(artisans.get(3), "Bankura Hand-Pinched Terracotta Planter Trio",
                "Set of three breathable terracotta planters featuring folk geometric incisions fired in wood-ash kilns.",
                CraftCategory.POTTERY, "1850.00", "2200.00", 20, "Red laterite clay, fine river sand",
                "18 cm, 14 cm, 11 cm", "Suitable for indoor and sheltered balcony spaces; wipe excess moisture.", 12, EcoScore.A,
                "https://images.unsplash.com/photo-1493106641515-6b5631de4bb9?auto=format&fit=crop&w=800&q=80",
                baseTime.plusDays(4)));
        products.add(buildProduct(artisans.get(0), "Amber Palace Turquoise Glazed Table Lamp Base",
                "Sculpted amphora lamp base with hand-brushed jaali motif, pre-wired with braided cotton cord.",
                CraftCategory.POTTERY, "4200.00", "4900.00", 7, "Quartz ceramic body, brass collar, cotton-braid wiring",
                "38 cm x 19 cm", "Dust regularly with a microfiber cloth; use LED bulbs up to 12W.", 26, EcoScore.B,
                "https://images.unsplash.com/photo-1590422749897-47036da0b0ff?auto=format&fit=crop&w=800&q=80",
                baseTime.plusDays(5)));

        // 6-10: WEAVING
        products.add(buildProduct(artisans.get(1), "Banarasi Katan Silk Shikargah Handloom Stole",
                "Lustrous mulberry silk stole woven on traditional pit looms with intricate antique gold zari floral vines.",
                CraftCategory.WEAVING, "6800.00", "7900.00", 8, "Pure mulberry Katan silk, tested silver-gilt zari",
                "210 cm x 72 cm", "Dry clean only; store folded in unbleached muslin cloth.", 64, EcoScore.A,
                "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80",
                baseTime.plusDays(6)));
        products.add(buildProduct(artisans.get(11), "Yeola Paithani Peacock Pallu Dupatta",
                "Handwoven silk-cotton dupatta featuring vibrant muniya parrot and mor peacock motifs along the pallu.",
                CraftCategory.WEAVING, "8400.00", "9600.00", 6, "2-ply mulberry silk, mercerized cotton, zari",
                "245 cm x 90 cm", "Dry clean only; refold periodically along different creases.", 80, EcoScore.A,
                "https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=800&q=80",
                baseTime.plusDays(7)));
        products.add(buildProduct(artisans.get(3), "Shantiniketan Indigo Natural-Dyed Jamdani Scarf",
                "Airy hand-spun khadi cotton scarf woven with supplementary weft geometric butis and fermented indigo dye.",
                CraftCategory.WEAVING, "2900.00", "3400.00", 15, "100-count handspun khadi cotton, natural indigo",
                "200 cm x 65 cm", "Cold hand wash separately with pH-neutral detergent; dry in shade.", 36, EcoScore.A,
                "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=800&q=80",
                baseTime.plusDays(8)));
        products.add(buildProduct(artisans.get(1), "Kashi Heritage Brocade Cushion Cover Pair",
                "Set of two handloom brocade cushion covers accented with lotus medallions and concealed brass zippers.",
                CraftCategory.WEAVING, "2350.00", "2800.00", 16, "Pure Tussar-Katan silk blend, cotton lining",
                "45 cm x 45 cm (pair)", "Spot clean or dry clean; keep away from direct afternoon sunlight.", 24, EcoScore.B,
                "https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=800&q=80",
                baseTime.plusDays(9)));
        products.add(buildProduct(artisans.get(11), "Deccan Handspun Kala Cotton Table Runner",
                "Rain-fed indigenous Kala cotton table runner with subtle temple-border weaves and hand-knotted tassels.",
                CraftCategory.WEAVING, "1950.00", "2350.00", 22, "Organic rain-fed Kala cotton, madder root yarn",
                "185 cm x 38 cm", "Gentle cold wash; line dry in shade and steam press on low.", 20, EcoScore.A,
                "https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=800&q=80",
                baseTime.plusDays(10)));

        // 11-15: WOOD_CARVING
        products.add(buildProduct(artisans.get(2), "Mysore Rosewood Carved Elephant Procession",
                "Single-block hand-carved rosewood figurine depicting a royal ceremonial procession with fine caparison detailing.",
                CraftCategory.WOOD_CARVING, "5600.00", "6500.00", 7, "Seasoned Indian rosewood, beeswax polish",
                "28 cm x 10 cm x 17 cm", "Dust with soft bristle brush; buff annually with pure beeswax.", 48, EcoScore.B,
                "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=800&q=80",
                baseTime.plusDays(11)));
        products.add(buildProduct(artisans.get(9), "Malabar Teakwood Lotus Wall Relief Panel",
                "Deeply undercut architectural wall panel carved from reclaimed Malabar teak featuring blooming temple lotuses.",
                CraftCategory.WOOD_CARVING, "7400.00", "8500.00", 5, "Reclaimed Malabar teakwood, cold-pressed linseed oil",
                "60 cm x 40 cm x 4 cm", "Wipe with dry cloth; avoid damp walls and direct radiator heat.", 58, EcoScore.A,
                "https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=800&q=80",
                baseTime.plusDays(12)));
        products.add(buildProduct(artisans.get(2), "Channapatna Lacquered Wooden Spice Box",
                "Turned Wrightia wood masala box finished in natural turmeric-and-lac vegetable dyes with seven compartments.",
                CraftCategory.WOOD_CARVING, "2150.00", "2550.00", 19, "Wrightia tinctoria wood, natural shellac & turmeric dye",
                "21 cm diameter x 8 cm", "Wipe interior with dry cloth; never soak or place in dishwasher.", 16, EcoScore.A,
                "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80",
                baseTime.plusDays(13)));
        products.add(buildProduct(artisans.get(9), "Kochi Heritage Carved Mango-Wood Serving Tray",
                "Hand-gouged rectangular serving tray with raised lotus handles and food-safe walnut oil finish.",
                CraftCategory.WOOD_CARVING, "2650.00", "3100.00", 14, "Sustainably harvested mango wood, food-grade walnut oil",
                "42 cm x 28 cm x 5 cm", "Wipe clean after use; re-oil every few months with food-safe oil.", 22, EcoScore.A,
                "https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=800&q=80",
                baseTime.plusDays(14)));
        products.add(buildProduct(artisans.get(2), "Saharanpur Sheesham Jaali Jewelry Keepsake Chest",
                "Intricate geometric lattice-carved Sheesham wood chest lined with handloom raw silk and brass clasp.",
                CraftCategory.WOOD_CARVING, "3450.00", "3990.00", 11, "Sheesham hardwood, brass hardware, raw silk lining",
                "25 cm x 17 cm x 11 cm", "Clean latticework with a dry soft brush; keep away from moisture.", 30, EcoScore.B,
                "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80",
                baseTime.plusDays(15)));

        // 16-20: JEWELRY
        products.add(buildProduct(artisans.get(7), "Jaipur Meenakari Peacock Sterling Silver Jhumkas",
                "92.5 sterling silver bell earrings hand-enameled in ruby, emerald, and sapphire meenakari with pearl drops.",
                CraftCategory.JEWELRY, "4850.00", "5600.00", 12, "92.5 Hallmarked silver, vitreous enamel, freshwater pearls",
                "6.2 cm drop length", "Store in airtight zip pouch away from perfumes and hairspray.", 28, EcoScore.B,
                "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=800&q=80",
                baseTime.plusDays(16)));
        products.add(buildProduct(artisans.get(7), "Shahjahanabad Kundan Choker & Stud Set",
                "Handcrafted silver-base choker set with glass polki kundan stones framed in 24k gold foil meenakari reverse.",
                CraftCategory.JEWELRY, "11500.00", "13200.00", 5, "92.5 Silver, 24k gold kundan foil, uncut glass polki",
                "Adjustable silk dori, 38 cm", "Wipe gently with dry chamois leather after wear; store flat.", 52, EcoScore.C,
                "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80",
                baseTime.plusDays(17)));
        products.add(buildProduct(artisans.get(4), "Thanjavur Temple Lakshmi Gold-Plated Pendant",
                "Traditional Kemp stone-studded Goddess Lakshmi pendant sculpted using ancient Chola temple jewelry moulds.",
                CraftCategory.JEWELRY, "5200.00", "6100.00", 10, "Sterling silver core, 22k micron gold polish, synthetic Kemp stones",
                "5.5 cm x 4.2 cm pendant", "Keep dry; wipe with soft cotton cloth and store in velvet box.", 34, EcoScore.C,
                "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80",
                baseTime.plusDays(18)));
        products.add(buildProduct(artisans.get(7), "Bikaner Filigree Silver Crescent Cuff Bracelet",
                "Delicate tarkashi twisted silver wire cuff accented with hammered moonstone cabochons.",
                CraftCategory.JEWELRY, "3900.00", "4500.00", 13, "92.5 Sterling silver, natural rainbow moonstone",
                "6.0 cm inner diameter (adjustable)", "Polish occasionally with silver cloth; avoid chlorine or saltwater.", 25, EcoScore.B,
                "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=800&q=80",
                baseTime.plusDays(19)));
        products.add(buildProduct(artisans.get(10), "Cuttack Tarakasi Silver Filigree Brooch",
                "Featherweight floral rosette brooch woven from hair-thin annealed silver wires by Cuttack filigree masters.",
                CraftCategory.JEWELRY, "3200.00", "3750.00", 15, "Pure 92.5 sterling silver wire",
                "5.0 cm x 5.0 cm", "Clean gently with a soft dry brush; store in anti-tarnish tissue.", 24, EcoScore.B,
                "https://images.unsplash.com/photo-1602173574767-37ac01994b2a?auto=format&fit=crop&w=800&q=80",
                baseTime.plusDays(20)));

        // 21-25: EMBROIDERY
        products.add(buildProduct(artisans.get(5), "Lucknowi Chikankari Mulmul Ivory Kurta Stole",
                "Hand-embroidered fine cotton mulmul stole displaying 14 traditional Chikankari stitches including bakhiya and jali.",
                CraftCategory.EMBROIDERY, "3600.00", "4200.00", 16, "Pure Bengal mulmul cotton, mercerized cotton thread",
                "220 cm x 80 cm", "Hand wash cold inside-out with mild soap; dry flat in shade.", 45, EcoScore.A,
                "https://images.unsplash.com/photo-1582738411706-bfc8e691d1c2?auto=format&fit=crop&w=800&q=80",
                baseTime.plusDays(21)));
        products.add(buildProduct(artisans.get(3), "Birbhum Kantha Narrative Embroidered Tussar Throw",
                "Reversible pure tussar silk throw densely quilted in running Kantha stitches depicting pastoral Bengal flora.",
                CraftCategory.EMBROIDERY, "7800.00", "9000.00", 6, "Wild Ghicha tussar silk, recycled cotton sari thread",
                "215 cm x 140 cm", "Dry clean only; air periodically in gentle morning breeze.", 95, EcoScore.A,
                "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=800&q=80",
                baseTime.plusDays(22)));
        products.add(buildProduct(artisans.get(5), "Awadhi Zardozi Velvet Ceremonial Clutch",
                "Structured midnight-navy silk velvet clutch embroidered with metallic dabka, nakshi, and seed pearls.",
                CraftCategory.EMBROIDERY, "4100.00", "4800.00", 11, "Silk velvet, brass dabka coil, glass beads, satin lining",
                "24 cm x 13 cm x 5 cm", "Spot clean only; store wrapped in butter paper inside dust bag.", 38, EcoScore.C,
                "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=800&q=80",
                baseTime.plusDays(23)));
        products.add(buildProduct(artisans.get(5), "Kutch Mirrorwork & Aari Cushion Trio",
                "Set of three hand-embroidered organic cotton cushion covers inlaid with hand-cut shisha mirrors.",
                CraftCategory.EMBROIDERY, "2850.00", "3350.00", 14, "Handloom cotton canvas, wool thread, glass shisha mirrors",
                "40 cm x 40 cm (set of 3)", "Dry clean or gentle cold spot wash; do not iron directly over mirrors.", 32, EcoScore.A,
                "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80",
                baseTime.plusDays(24)));
        products.add(buildProduct(artisans.get(3), "Phulkari Bagh Geometric Silk Shawl",
                "Vibrant mustard and crimson hand-darned Phulkari shawl using untwisted pat silk floss over khaddar cotton.",
                CraftCategory.EMBROIDERY, "5900.00", "6800.00", 9, "Handwoven khaddar cotton, pure pat silk floss",
                "230 cm x 105 cm", "Dry clean only; store folded with natural cedarwood sachet.", 70, EcoScore.A,
                "https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=800&q=80",
                baseTime.plusDays(25)));

        // 26-30: METALWORK
        products.add(buildProduct(artisans.get(4), "Swamimalai Lost-Wax Chola Bronze Nataraja",
                "Museum-grade Panchaloha five-metal bronze sculpture cast in an individual clay mould and chiseled by hand.",
                CraftCategory.METALWORK, "14800.00", "17500.00", 4, "Panchaloha alloy (copper, brass, lead, silver, gold trace)",
                "32 cm x 24 cm x 11 cm", "Wipe with soft dry cloth; apply light coat of sesame oil yearly if desired.", 110, EcoScore.B,
                "https://images.unsplash.com/photo-1577705998148-6da4f3963bc8?auto=format&fit=crop&w=800&q=80",
                baseTime.plusDays(26)));
        products.add(buildProduct(artisans.get(10), "Bastar Dokra Brass Ceremonial Oil Lamp",
                "Tribal lost-wax Dokra brass diya stand featuring coiled wire patterns and perched peacock finial.",
                CraftCategory.METALWORK, "3400.00", "3950.00", 12, "Recycled bell metal brass, beeswax mould casting",
                "27 cm x 13 cm", "Clean ash gently with warm water and lemon-tamarind paste; dry thoroughly.", 28, EcoScore.A,
                "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80",
                baseTime.plusDays(27)));
        products.add(buildProduct(artisans.get(11), "Pune Tambat Hammered Copper Water Pitcher",
                "Hand-planished pure copper surahi pitcher with kalai tin-lined interior for daily Ayurvedic hydration.",
                CraftCategory.METALWORK, "2750.00", "3250.00", 17, "99.9% pure copper, food-safe kalai tin interior",
                "24 cm height (1.5 L capacity)", "Clean outside with pitambari/lemon; rinse inside gently with soft sponge.", 19, EcoScore.A,
                "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80",
                baseTime.plusDays(28)));
        products.add(buildProduct(artisans.get(4), "Kumbakonam Heavy Brass Urli Floating Bowl",
                "Cast heavy-gauge temple brass urli bowl with scalloped rim, ideal for floating jasmine and rose petals.",
                CraftCategory.METALWORK, "4950.00", "5800.00", 10, "Solid sand-cast Kumbakonam brass",
                "36 cm diameter x 12 cm", "Change water every 2 days; dry fully after rinsing to preserve golden sheen.", 32, EcoScore.B,
                "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80",
                baseTime.plusDays(29)));
        products.add(buildProduct(artisans.get(9), "Aranmula Hand-Polished Speculum Metal Mirror",
                "Authentic GI-tagged Aranmula Kannadi front-surface metal alloy mirror mounted in an ornate brass frame.",
                CraftCategory.METALWORK, "8900.00", "10200.00", 6, "Proprietary copper-tin speculum alloy, brass frame",
                "19 cm x 13 cm", "Touch only the frame; clean mirror face exclusively with provided chamois cloth.", 46, EcoScore.B,
                "https://images.unsplash.com/photo-1519710164239-da123dc03ef4?auto=format&fit=crop&w=800&q=80",
                baseTime.plusDays(30)));

        // 31-35: PAINTINGS
        products.add(buildProduct(artisans.get(10), "Raghurajpur Pattachitra Tree of Life Scroll",
                "Hand-primed tamarind-gum tussar cloth scroll painted with natural stone pigments depicting cosmic flora and fauna.",
                CraftCategory.PAINTINGS, "6400.00", "7500.00", 8, "Tussar silk canvas, chalk-tamarind primer, mineral colors",
                "65 cm x 48 cm", "Frame behind UV-filtering glass; keep away from high humidity.", 62, EcoScore.A,
                "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=800&q=80",
                baseTime.plusDays(31)));
        products.add(buildProduct(artisans.get(6), "Dahanu Warli Harvest Dance Mud-Wash Canvas",
                "Minimalist terracotta and rice-paste Warli composition capturing rhythmic Tarpa circle dancers.",
                CraftCategory.PAINTINGS, "3800.00", "4450.00", 12, "Handmade cotton paper, natural geru earth & rice pigment",
                "55 cm x 42 cm", "Store or display framed out of direct sunlight; never wet the surface.", 34, EcoScore.A,
                "https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?auto=format&fit=crop&w=800&q=80",
                baseTime.plusDays(32)));
        products.add(buildProduct(artisans.get(6), "Madhubani Bharni Fish & Lotus Folio",
                "Fine bamboo-nib ink and natural vegetable-dye Mithila painting symbolizing prosperity and harmony.",
                CraftCategory.PAINTINGS, "4300.00", "5000.00", 10, "Handmade Lokta paper, turmeric, indigo, and neem ink",
                "50 cm x 38 cm", "Frame under matte glass; wipe glass only without opening seal.", 40, EcoScore.A,
                "https://images.unsplash.com/photo-1547891654-e66ed7ebb968?auto=format&fit=crop&w=800&q=80",
                baseTime.plusDays(33)));
        products.add(buildProduct(artisans.get(10), "Kalamkari Hand-Painted Mahabharata Wall Hanging",
                "Srikalahasti bamboo-kalam freehand painted cotton hanging dyed through 17 natural alum and myrobalan baths.",
                CraftCategory.PAINTINGS, "7200.00", "8400.00", 7, "Unbleached gada cotton, myrobalan, jaggery-iron black",
                "120 cm x 85 cm", "Dry clean or dust gently with vacuum brush attachment.", 75, EcoScore.A,
                "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=800&q=80",
                baseTime.plusDays(34)));
        products.add(buildProduct(artisans.get(6), "Pichwai Monsoon Lotus & Peacock Miniature",
                "Delicate Nathdwara-school miniature painting finished with stone gouache and 22k shell-gold highlights.",
                CraftCategory.PAINTINGS, "9500.00", "11000.00", 5, "Wasli layered rag paper, stone pigments, shell gold",
                "46 cm x 36 cm", "Display indoors in dry room; frame with acid-free mat board.", 88, EcoScore.B,
                "https://images.unsplash.com/photo-1541961017774-22349e4a1262?auto=format&fit=crop&w=800&q=80",
                baseTime.plusDays(35)));

        // 36-40: BIDRIWARE
        products.add(buildProduct(artisans.get(8), "Bidar Silver-Inlaid Surahi Water Ewer",
                "Matte-black zinc-copper alloy surahi inlaid with pure silver Aftabi stars and lotus vines.",
                CraftCategory.BIDRIWARE, "9800.00", "11400.00", 6, "Bidri zinc-copper alloy (16:1), 999 pure silver wire",
                "31 cm height x 14 cm", "Wipe dry; never use chemical metal polish or abrasive pads.", 72, EcoScore.B,
                "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=800&q=80",
                baseTime.plusDays(36)));
        products.add(buildProduct(artisans.get(8), "Deccan Tarkashi Silver Floral Paan Box",
                "Octagonal Bidri keepsake box featuring fine geometric silver tarkashi inlay and hinged lid.",
                CraftCategory.BIDRIWARE, "5400.00", "6300.00", 11, "Zinc-copper Bidri alloy, pure silver inlay",
                "15 cm x 15 cm x 7 cm", "Buff gently with dry flannel cloth; keep away from acidic liquids.", 44, EcoScore.B,
                "https://images.unsplash.com/photo-1600585152220-90363fe7e115?auto=format&fit=crop&w=800&q=80",
                baseTime.plusDays(37)));
        products.add(buildProduct(artisans.get(8), "Golconda Tehnishan Silver Crest Wall Plate",
                "Collector wall plate engraved in deep relief and sheet-silver Tehnishan inlay inspired by Deccan arches.",
                CraftCategory.BIDRIWARE, "8200.00", "9500.00", 7, "Bidri alloy, pure silver sheet inlay, brass hanger",
                "28 cm diameter", "Dust softly; avoid water immersion to preserve deep matte patina.", 60, EcoScore.B,
                "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80",
                baseTime.plusDays(38)));
        products.add(buildProduct(artisans.get(8), "Bidriware Silver-Inlaid Pen & Desk Caddy",
                "Architectural desktop organizer pairing velvety charcoal Bidri finish with crisp silver chevron bands.",
                CraftCategory.BIDRIWARE, "3650.00", "4250.00", 15, "Zinc-copper Bidri alloy, pure silver wire",
                "11 cm x 8 cm x 12 cm", "Wipe with dry cotton cloth; occasional tiny drop of coconut oil deepens black.", 26, EcoScore.B,
                "https://images.unsplash.com/photo-1567016432779-094069958ea5?auto=format&fit=crop&w=800&q=80",
                baseTime.plusDays(39)));
        products.add(buildProduct(artisans.get(8), "Nizam Heritage Silver Peacock Bidri Candle Holders",
                "Matched pair of turned Bidri taper candle holders adorned with delicate silver plumage motifs.",
                CraftCategory.BIDRIWARE, "6200.00", "7200.00", 9, "Bidri zinc-copper alloy, 999 pure silver inlay",
                "19 cm height (pair)", "Remove cooled wax gently with wooden pick; buff with soft dry cloth.", 48, EcoScore.B,
                "https://images.unsplash.com/photo-1549497538-303791108f95?auto=format&fit=crop&w=800&q=80",
                baseTime.plusDays(40)));

        return productRepository.saveAll(products);
    }

    private Product buildProduct(
            Artisan artisan,
            String name,
            String description,
            CraftCategory category,
            String price,
            String originalPrice,
            int stock,
            String materials,
            String dimensions,
            String careInstructions,
            int hoursOfWork,
            EcoScore ecoScore,
            String imageUrl,
            LocalDateTime createdAt) {
        return Product.builder()
                .artisan(artisan)
                .name(name)
                .description(description)
                .category(category)
                .price(new BigDecimal(price))
                .originalPrice(new BigDecimal(originalPrice))
                .stock(stock)
                .rating(0.0)
                .reviewCount(0)
                .materials(materials)
                .dimensions(dimensions)
                .careInstructions(careInstructions)
                .hoursOfWork(hoursOfWork)
                .ecoScore(ecoScore)
                .imageUrl(imageUrl)
                .model3dUrl(null)
                .createdAt(createdAt)
                .build();
    }

    private void seedOwnershipEvents(List<Product> products) {
        List<OwnershipEvent> events = new ArrayList<>();
        LocalDate baseDate = LocalDate.now().minusMonths(4);

        for (int i = 0; i < products.size(); i++) {
            Product product = products.get(i);
            Artisan artisan = product.getArtisan();
            LocalDate craftedDate = baseDate.plusDays(i * 2L);

            events.add(OwnershipEvent.builder()
                    .product(product)
                    .date(craftedDate)
                    .ownerName(artisan.getName() + " Studio, " + artisan.getCity())
                    .description("Handcrafted in " + artisan.getCity() + " (" + product.getHoursOfWork()
                            + " artisan hours) using " + product.getMaterials() + ".")
                    .build());

            events.add(OwnershipEvent.builder()
                    .product(product)
                    .date(craftedDate.plusDays(6))
                    .ownerName("Kaladarshan Craft Guild Authenticity Lab")
                    .description("Verified origin, natural material purity, and artisan hallmark registration #"
                            + (1000 + i) + ".")
                    .build());

            if (i % 2 == 0) {
                events.add(OwnershipEvent.builder()
                        .product(product)
                        .date(craftedDate.plusDays(11))
                        .ownerName("Kaladarshan Heritage Vault, " + artisan.getState())
                        .description("Eco-certified packaging completed (Sustainability Grade "
                                + product.getEcoScore() + "); ready for direct collector dispatch.")
                        .build());
            }
        }
        ownershipEventRepository.saveAll(events);
    }

    private void seedReviews(List<Product> products) {
        String[] reviewers = {
                "Aarav Mehta", "Nandini Iyer", "Rohan Deshmukh", "Kavita Krishnan",
                "Siddharth Rao", "Pooja Malhotra", "Devika Sen", "Vikram Bhatia"
        };
        String[] comments = {
                "Extraordinary craftsmanship! The tactile finish and detailing look even richer in person.",
                "Arrived safely in zero-plastic honeycomb packaging with the artisan provenance card.",
                "Truly authentic heirloom piece. You can feel the hours of careful handwork in every curve.",
                "Gifted this to my parents for their anniversary and they immediately placed it in the living room.",
                "Colors and proportions match the gallery photos closely, and the finishing is impeccable."
        };

        List<Review> allReviews = new ArrayList<>();
        for (int i = 0; i < products.size(); i++) {
            Product product = products.get(i);
            int reviewsForProduct = (i % 3 == 0) ? 3 : 2;
            int starSum = 0;

            for (int r = 0; r < reviewsForProduct; r++) {
                int stars = ((i + r) % 4 == 0) ? 4 : 5;
                starSum += stars;
                allReviews.add(Review.builder()
                        .product(product)
                        .reviewerName(reviewers[(i + r) % reviewers.length])
                        .stars(stars)
                        .text(comments[(i + r) % comments.length])
                        .verifiedPurchase(true)
                        .createdAt(LocalDateTime.now().minusDays(20L - r * 3L))
                        .build());
            }

            double avg = Math.round(((double) starSum / reviewsForProduct) * 100.0) / 100.0;
            product.setRating(avg);
            product.setReviewCount(reviewsForProduct);
        }

        reviewRepository.saveAll(allReviews);
        productRepository.saveAll(products);
    }

    private void seedPartnerShops() {
        List<PartnerShop> shops = List.of(
                PartnerShop.builder()
                        .name("Kaladarshan Johari Bazaar Collective")
                        .address("42 Haldiyon Ka Rasta, Johari Bazaar")
                        .city("Jaipur")
                        .latitude(26.9185)
                        .longitude(75.8266)
                        .phone("+91-141-2561401")
                        .openingHours("10:00 AM - 8:00 PM (Daily)")
                        .craftsSold("Blue Pottery, Meenakari Jewelry, Block Textiles")
                        .build(),
                PartnerShop.builder()
                        .name("Indiranagar Artisan Pavilion")
                        .address("100 Feet Road, HAL 2nd Stage, Indiranagar")
                        .city("Bengaluru")
                        .latitude(12.9784)
                        .longitude(77.6408)
                        .phone("+91-80-41123890")
                        .openingHours("10:30 AM - 8:30 PM (Daily)")
                        .craftsSold("Channapatna Woodcraft, Bidriware, Silk Weaves")
                        .build(),
                PartnerShop.builder()
                        .name("Jayanagar Heritage Craft Studio")
                        .address("11th Main Road, 4th Block, Jayanagar")
                        .city("Bengaluru")
                        .latitude(12.9299)
                        .longitude(77.5838)
                        .phone("+91-80-26634120")
                        .openingHours("10:00 AM - 8:00 PM (Tue-Sun)")
                        .craftsSold("Sandalwood Carvings, Chola Bronzes, Handloom")
                        .build(),
                PartnerShop.builder()
                        .name("Kala Ghoda Guild Gallery")
                        .address("18 Rope Walk Lane, Kala Ghoda, Fort")
                        .city("Mumbai")
                        .latitude(18.9281)
                        .longitude(72.8321)
                        .phone("+91-22-22675410")
                        .openingHours("11:00 AM - 8:00 PM (Daily)")
                        .craftsSold("Warli Art, Paithani Weaves, Copperware")
                        .build(),
                PartnerShop.builder()
                        .name("Bandra Handloom & Craft Courtyard")
                        .address("Chapel Road, Ranwar Village, Bandra West")
                        .city("Mumbai")
                        .latitude(19.0596)
                        .longitude(72.8295)
                        .phone("+91-22-26428910")
                        .openingHours("11:00 AM - 8:30 PM (Tue-Sun)")
                        .craftsSold("Kutch Embroidery, Blue Pottery, Silver Filigree")
                        .build(),
                PartnerShop.builder()
                        .name("Dilli Haat Craft Cooperative Booth")
                        .address("Sri Aurobindo Marg, INA")
                        .city("Delhi")
                        .latitude(28.5733)
                        .longitude(77.2075)
                        .phone("+91-11-24678812")
                        .openingHours("10:30 AM - 9:00 PM (Daily)")
                        .craftsSold("Chikankari, Kundan Jewelry, Madhubani Paintings")
                        .build(),
                PartnerShop.builder()
                        .name("Hauz Khas Heritage Looms")
                        .address("24 Hauz Khas Village, Deer Park Lane")
                        .city("Delhi")
                        .latitude(28.5535)
                        .longitude(77.1942)
                        .phone("+91-11-26512044")
                        .openingHours("11:00 AM - 7:30 PM (Wed-Mon)")
                        .craftsSold("Banarasi Zari, Zardozi, Pichwai Miniatures")
                        .build(),
                PartnerShop.builder()
                        .name("Mylapore Temple Craft Emporium")
                        .address("North Mada Street, Mylapore")
                        .city("Chennai")
                        .latitude(13.0339)
                        .longitude(80.2698)
                        .phone("+91-44-24641920")
                        .openingHours("9:30 AM - 8:30 PM (Daily)")
                        .craftsSold("Chola Bronze, Kemp Jewelry, Kalamkari")
                        .build(),
                PartnerShop.builder()
                        .name("Park Street Bengal Craft House")
                        .address("56 Park Street, Mullick Bazar")
                        .city("Kolkata")
                        .latitude(22.5515)
                        .longitude(88.3533)
                        .phone("+91-33-22294310")
                        .openingHours("10:30 AM - 8:00 PM (Mon-Sat)")
                        .craftsSold("Kantha Embroidery, Jamdani, Terracotta")
                        .build(),
                PartnerShop.builder()
                        .name("Ghats of Kashi Silk Atelier")
                        .address("Dashashwamedh Road, Godowlia")
                        .city("Varanasi")
                        .latitude(25.3088)
                        .longitude(83.0085)
                        .phone("+91-542-2401189")
                        .openingHours("10:00 AM - 8:00 PM (Daily)")
                        .craftsSold("Banarasi Katan Silk, Brocade Cushions")
                        .build(),
                PartnerShop.builder()
                        .name("Banjara Hills Deccan Crafts")
                        .address("Road No. 12, Banjara Hills")
                        .city("Hyderabad")
                        .latitude(17.4126)
                        .longitude(78.4398)
                        .phone("+91-40-23387620")
                        .openingHours("10:30 AM - 8:30 PM (Daily)")
                        .craftsSold("Bidriware, Kalamkari, Dokra Metalwork")
                        .build(),
                PartnerShop.builder()
                        .name("Deccan Tambat & Paithani Kendra")
                        .address("Fergusson College Road, Shivajinagar")
                        .city("Pune")
                        .latitude(18.5227)
                        .longitude(73.8415)
                        .phone("+91-20-25651190")
                        .openingHours("10:00 AM - 8:00 PM (Tue-Sun)")
                        .craftsSold("Hammered Copperware, Paithani, Warli Art")
                        .build(),
                PartnerShop.builder()
                        .name("Hazratganj Chikankari Guild")
                        .address("19 Mahatma Gandhi Marg, Hazratganj")
                        .city("Lucknow")
                        .latitude(26.8505)
                        .longitude(80.9451)
                        .phone("+91-522-2623410")
                        .openingHours("10:30 AM - 8:30 PM (Daily)")
                        .craftsSold("Awadhi Chikankari, Zardozi Clutches")
                        .build(),
                PartnerShop.builder()
                        .name("Fort Kochi Spice & Craft Co-op")
                        .address("Princess Street, Fort Kochi")
                        .city("Kochi")
                        .latitude(9.9658)
                        .longitude(76.2421)
                        .phone("+91-484-2215609")
                        .openingHours("9:30 AM - 7:30 PM (Daily)")
                        .craftsSold("Aranmula Metal Mirrors, Rosewood & Teak Carvings")
                        .build(),
                PartnerShop.builder()
                        .name("Ekamra Kalinga Craft Museum Shop")
                        .address("Janpath Road, Unit 3, Kharvela Nagar")
                        .city("Bhubaneswar")
                        .latitude(20.2759)
                        .longitude(85.8403)
                        .phone("+91-674-2534112")
                        .openingHours("10:00 AM - 7:30 PM (Tue-Sun)")
                        .craftsSold("Pattachitra Scrolls, Cuttack Tarakasi, Dokra Brass")
                        .build()
        );
        partnerShopRepository.saveAll(shops);
    }

    private void seedCoupons() {
        List<Coupon> coupons = List.of(
                Coupon.builder()
                        .code("CRAFT10")
                        .percentOff(new BigDecimal("10.00"))
                        .flatOff(null)
                        .minOrder(new BigDecimal("0.00"))
                        .expiresAt(LocalDateTime.now().plusYears(2))
                        .usageLimit(10000)
                        .usedCount(0)
                        .active(true)
                        .build(),
                Coupon.builder()
                        .code("HERITAGE15")
                        .percentOff(new BigDecimal("15.00"))
                        .flatOff(null)
                        .minOrder(new BigDecimal("5000.00"))
                        .expiresAt(LocalDateTime.now().plusYears(1))
                        .usageLimit(500)
                        .usedCount(0)
                        .active(true)
                        .build(),
                Coupon.builder()
                        .code("WELCOME250")
                        .percentOff(null)
                        .flatOff(new BigDecimal("250.00"))
                        .minOrder(new BigDecimal("1500.00"))
                        .expiresAt(LocalDateTime.now().plusYears(1))
                        .usageLimit(2000)
                        .usedCount(0)
                        .active(true)
                        .build()
        );
        couponRepository.saveAll(coupons);
    }
}
