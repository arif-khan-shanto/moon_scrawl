const axios = require("axios");
const cheerio = require("cheerio");
const fs = require("fs");

// Mapping of Bangla months to English months
const banglaToEnglishMonths = {
  জানুয়ারি: "Jan",
  ফেব্রুয়ারি: "Feb",
  মার্চ: "Mar",
  এপ্রিল: "Apr",
  মে: "May",
  জুন: "Jun",
  জুলাই: "Jul",
  আগস্ট: "Aug",
  সেপ্টেম্বর: "Sep",
  অক্টবর: "Oct",
  নভেম্বর: "Nov",
  ডিসেম্বর: "Dec",
};

// Function to scrape New Moon and Full Moon dates
async function scrapeMoonPhases() {
  const moonData = {};

  try {
    // Loop through the years from 2005 to 2045
    for (let year = 2005; year <= 2045; year++) {
      const url = `https://www.timeanddate.com/moon/phases/?year=${year}`;

      // Fetch the HTML of the page
      const { data } = await axios.get(url);

      // Load the HTML into cheerio
      const $ = cheerio.load(data);

      // Array to hold the New Moon and Full Moon dates for the current year
      const dates = [];

      // Iterate through the rows of the table
      $("table.tb-sm.zebra.fw.tb-hover tbody tr").each((i, row) => {
        let newMoonDate = $(row).find("td.tr").eq(0).text().trim();
        let fullMoonDate = $(row).find("td.tr").eq(4).text().trim();

        // If the date is in Bangla, convert it to English
        Object.keys(banglaToEnglishMonths).forEach((banglaMonth) => {
          if (newMoonDate.includes(banglaMonth)) {
            newMoonDate = newMoonDate.replace(
              banglaMonth,
              banglaToEnglishMonths[banglaMonth]
            );
          }
          if (fullMoonDate.includes(banglaMonth)) {
            fullMoonDate = fullMoonDate.replace(
              banglaMonth,
              banglaToEnglishMonths[banglaMonth]
            );
          }
        });

        // Push the dates if both New Moon and Full Moon dates are found
        if (newMoonDate) {
          dates.push(newMoonDate);
        }
        if (fullMoonDate) {
          dates.push(fullMoonDate);
        }
      });

      // Save the dates for the current year if any dates are found
      if (dates.length > 0) {
        moonData[year] = dates;
      }
    }

    // Write the scraped data to a JSON file
    fs.writeFileSync(
      "moon_phases.json",
      JSON.stringify(moonData, null, 4),
      "utf-8"
    );

    console.log("Moon phases data has been saved to moon_phases.json");
  } catch (error) {
    console.error("Error scraping the page:", error);
  }
}

// Example usage
scrapeMoonPhases();
