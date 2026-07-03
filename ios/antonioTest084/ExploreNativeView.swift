import UIKit

class ExploreNativeView: UIView {
  private let titleLabel = UILabel()
  private let counterLabel = UILabel()
  private let nameLabel = UILabel()
  private let apiLabel = UILabel()
  private var latestName = ""

  override init(frame: CGRect) {
    super.init(frame: frame)
    setupUI()
    NotificationCenter.default.addObserver(self, selector: #selector(onStateChange(_:)), name: NSNotification.Name("RNStateChange"), object: nil)
    applyLatestState()
  }

  required init?(coder: NSCoder) { fatalError() }
  deinit { NotificationCenter.default.removeObserver(self) }

  private func setupUI() {
    backgroundColor = UIColor(red: 0.9, green: 1.0, blue: 0.9, alpha: 1.0)
    layer.cornerRadius = 12
    layer.borderWidth = 2
    layer.borderColor = UIColor.systemGreen.cgColor

    titleLabel.text = "🍎 NATIVE VIEW (iOS)"
    titleLabel.font = .boldSystemFont(ofSize: 16)
    titleLabel.textAlignment = .center

    counterLabel.text = "Counter: 0"
    counterLabel.font = .systemFont(ofSize: 14)
    counterLabel.textAlignment = .center

    nameLabel.text = "Typed name: michael"
    nameLabel.font = .systemFont(ofSize: 13)
    nameLabel.textAlignment = .center

    apiLabel.text = "Waiting for API data..."
    apiLabel.font = .systemFont(ofSize: 12)
    apiLabel.textAlignment = .center
    apiLabel.numberOfLines = 3

    let stack = UIStackView(arrangedSubviews: [titleLabel, counterLabel, nameLabel, apiLabel])
    stack.axis = .vertical
    stack.spacing = 6
    stack.translatesAutoresizingMaskIntoConstraints = false
    addSubview(stack)
    NSLayoutConstraint.activate([
      stack.centerXAnchor.constraint(equalTo: centerXAnchor),
      stack.centerYAnchor.constraint(equalTo: centerYAnchor),
      stack.leadingAnchor.constraint(equalTo: leadingAnchor, constant: 12),
      stack.trailingAnchor.constraint(equalTo: trailingAnchor, constant: -12),
    ])
  }

  private func applyLatestState() {
    if let counters = StoreObserverModule.currentStateValue(for: "counters") {
      applyState(key: "counters", value: counters)
    }
    if let name = StoreObserverModule.currentStateValue(for: "exploreName") {
      applyState(key: "exploreName", value: name)
    }
    if let apiData = StoreObserverModule.currentStateValue(for: "apiData") {
      applyState(key: "apiData", value: apiData)
    }
    if let apiErrors = StoreObserverModule.currentStateValue(for: "apiErrors") {
      applyState(key: "apiErrors", value: apiErrors)
    }
  }

  @objc private func onStateChange(_ notification: Notification) {
    guard let info = notification.userInfo,
          let key = info["key"] as? String,
          let value = info["value"] as? String else { return }
    DispatchQueue.main.async {
      self.applyState(key: key, value: value)
    }
  }

  private func applyState(key: String, value: String) {
    if key == "counters", let data = value.data(using: .utf8),
       let counters = try? JSONSerialization.jsonObject(with: data) as? [String: Any] {
      let count = counters["explore"] as? Int ?? 0
      counterLabel.text = "Explore Counter: \(count)"
    }

    if key == "exploreName" {
      let nextName = value.trimmingCharacters(in: .whitespacesAndNewlines)
      let didChange = nextName != latestName
      latestName = nextName
      nameLabel.text = latestName.isEmpty ? "Typed name: -" : "Typed name: \(latestName)"
      if didChange {
        apiLabel.text = "Waiting for API data..."
      }
    }

    if key == "apiData", let data = value.data(using: .utf8),
       let apiData = try? JSONSerialization.jsonObject(with: data) as? [String: Any] {
      for (queryKey, queryValue) in apiData {
        if queryKey.contains("getAgePrediction"), let obj = queryValue as? [String: Any],
           let name = obj["name"] as? String {
          guard latestName.isEmpty || name.caseInsensitiveCompare(latestName) == .orderedSame else {
            continue
          }
          let ageText: String
          if let age = obj["age"] as? Int {
            ageText = "\(age)"
          } else {
            ageText = "unknown"
          }
          apiLabel.text = "👤 \(name) → predicted age: \(ageText)"
        }
      }
    }

    if key == "apiErrors", let data = value.data(using: .utf8),
       let apiErrors = try? JSONSerialization.jsonObject(with: data) as? [String: Any] {
      for (queryKey, queryValue) in apiErrors {
        guard queryKey.contains("getAgePrediction"),
              let obj = queryValue as? [String: Any] else { continue }
        if let originalArgs = obj["originalArgs"] as? String,
           !latestName.isEmpty,
           originalArgs.caseInsensitiveCompare(latestName) != .orderedSame {
          continue
        }
        if let error = obj["error"] as? [String: Any],
           let status = error["status"] {
          if let statusCode = status as? Int, statusCode == 429 {
            apiLabel.text = "Agify API rate limit reached"
          } else {
            apiLabel.text = "Agify API error (\(status))"
          }
        } else {
          apiLabel.text = "Age prediction unavailable"
        }
      }
    }
  }
}
