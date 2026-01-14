import WidgetKit
import SwiftUI

struct DailyWord: Codable {
    let id: Int
    let russian: String
    let turkish: String
    let pronunciation: String?
}

struct Provider: TimelineProvider {
    func placeholder(in context: Context) -> SimpleEntry {
        SimpleEntry(date: Date(), word: DailyWord(id: 0, russian: "Привет", turkish: "Merhaba", pronunciation: "Privet"))
    }

    func getSnapshot(in context: Context, completion: @escaping (SimpleEntry) -> ()) {
        let entry = SimpleEntry(date: Date(), word: loadData())
        completion(entry)
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<Entry>) -> ()) {
        let entry = SimpleEntry(date: Date(), word: loadData())
        // Update every hour
        let nextUpdate = Calendar.current.date(byAdding: .hour, value: 1, to: Date())!
        let timeline = Timeline(entries: [entry], policy: .after(nextUpdate))
        completion(timeline)
    }

    private func loadData() -> DailyWord {
        let userDefaults = UserDefaults(suiteName: "group.com.ercode.newwordseveryday")
        
        // 1. Try to load ALL words (Smart Widget logic)
        if let allWordsData = userDefaults?.string(forKey: "allWords")?.data(using: .utf8) {
            do {
                let allWords = try JSONDecoder().decode([DailyWord].self, from: allWordsData)
                if !allWords.isEmpty {
                     // Calculate day of year
                     let dayOfYear = Calendar.current.ordinality(of: .day, in: .year, for: Date()) ?? 1
                     let wordIndex = (dayOfYear - 1) % allWords.count
                     return allWords[wordIndex]
                }
            } catch {
                print("Error decoding allWords: \(error)")
            }
        }

        // 2. Fallback to single daily word (Legacy/Initial logic)
        if let data = userDefaults?.string(forKey: "dailyWord")?.data(using: .utf8) {
            do {
                let word = try JSONDecoder().decode(DailyWord.self, from: data)
                return word
            } catch {
                print("Error decoding dailyWord: \(error)")
            }
        }
        
        return DailyWord(id: 0, russian: "Привет", turkish: "Merhaba", pronunciation: "Privet")
    }
}

struct SimpleEntry: TimelineEntry {
    let date: Date
    let word: DailyWord
}

struct NewWordsWidgetEntryView : View {
    var entry: Provider.Entry
    @Environment(\.widgetFamily) var family

    var body: some View {
        if #available(iOS 17.0, *) {
            content
                .containerBackground(for: .widget) {
                    LinearGradient(
                        colors: [Color(hex: "6a11cb"), Color(hex: "2575fc")],
                        startPoint: .topLeading,
                        endPoint: .bottomTrailing
                    )
                }
        } else {
            ZStack {
                LinearGradient(
                    colors: [Color(hex: "6a11cb"), Color(hex: "2575fc")],
                    startPoint: .topLeading,
                    endPoint: .bottomTrailing
                )
                content
            }
        }
    }

    @ViewBuilder
    var content: some View {
        switch family {
        case .accessoryRectangular:
            VStack(alignment: .leading, spacing: 2) {
                Text(entry.word.russian)
                    .font(.headline)
                    .widgetAccentable()
                Text(entry.word.turkish)
                    .font(.subheadline)
                    .opacity(0.8)
            }
        case .accessoryCircular:
             ZStack {
                 Circle().stroke(lineWidth: 2)
                 Text(String(entry.word.russian.prefix(1)))
                     .font(.title)
                     .bold()
             }
        case .accessoryInline:
            Text("\(entry.word.russian): \(entry.word.turkish)")
        case .systemSmall, .systemMedium:
            VStack(spacing: 8) {
                Text("Günün Kelimesi")
                    .font(.caption2)
                    .fontWeight(.black)
                    .textCase(.uppercase)
                    .opacity(0.7)
                
                Text(entry.word.russian)
                    .font(.system(size: 28, weight: .bold, design: .rounded))
                    .minimumScaleFactor(0.5)
                
                if let pron = entry.word.pronunciation {
                    Text("/\(pron)/")
                        .font(.caption)
                        .italic()
                        .opacity(0.8)
                }
                
                Divider()
                    .background(Color.white.opacity(0.3))
                
                Text(entry.word.turkish)
                    .font(.system(size: 18, weight: .semibold, design: .rounded))
                    .minimumScaleFactor(0.7)
            }
            .foregroundColor(.white)
            .padding()
        default:
            Text(entry.word.russian)
                .foregroundColor(.white)
        }
    }
}

extension Color {
    init(hex: String) {
        let hex = hex.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)
        var int: UInt64 = 0
        Scanner(string: hex).scanHexInt64(&int)
        let a, r, g, b: UInt64
        switch hex.count {
        case 3: // RGB (12-bit)
            (a, r, g, b) = (255, (int >> 8) * 17, (int >> 4 & 0xF) * 17, (int & 0xF) * 17)
        case 6: // RGB (24-bit)
            (a, r, g, b) = (255, int >> 16, int >> 8 & 0xFF, int & 0xFF)
        case 8: // ARGB (32-bit)
            (a, r, g, b) = (int >> 24, int >> 16 & 0xFF, int >> 8 & 0xFF, int & 0xFF)
        default:
            (a, r, g, b) = (1, 1, 1, 0)
        }
        self.init(
            .sRGB,
            red: Double(r) / 255,
            green: Double(g) / 255,
            blue:  Double(b) / 255,
            opacity: Double(a) / 255
        )
    }
}

@main
struct NewWordsWidget: Widget {
    let kind: String = "NewWordsWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: Provider()) { entry in
            NewWordsWidgetEntryView(entry: entry)
        }
        .configurationDisplayName("Günün Kelimesi")
        .description("Her gün yeni bir Rusça kelime öğren.")
        .supportedFamilies([.accessoryRectangular, .accessoryCircular, .accessoryInline, .systemSmall, .systemMedium])
        .contentMarginsDisabled()
    }
}
