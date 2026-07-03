import UIKit

class SettingsNativeView: UIView {
  private let titleLabel = UILabel()
  private let counterLabel = UILabel()
  private let apiLabel = UILabel()
  private let backButton = UIButton(type: .system)

  override init(frame: CGRect) {
    super.init(frame: frame)
    setupUI()
    NotificationCenter.default.addObserver(self, selector: #selector(onStateChange(_:)), name: NSNotification.Name("RNStateChange"), object: nil)
    applyStoredState()
  }

  required init?(coder: NSCoder) { fatalError() }
  deinit { NotificationCenter.default.removeObserver(self) }

  private func setupUI() {
    backgroundColor = UIColor(red: 1.0, green: 0.95, blue: 0.9, alpha: 1.0)
    layer.cornerRadius = 12
    layer.borderWidth = 2
    layer.borderColor = UIColor.systemOrange.cgColor

    titleLabel.text = "🍎 NATIVE VIEW (iOS)"
    titleLabel.font = .boldSystemFont(ofSize: 16)
    titleLabel.textAlignment = .center

    counterLabel.text = "Counter: 0"
    counterLabel.font = .systemFont(ofSize: 14)
    counterLabel.textAlignment = .center

    apiLabel.text = "Waiting for API data..."
    apiLabel.font = .systemFont(ofSize: 12)
    apiLabel.textAlignment = .center
    apiLabel.numberOfLines = 3

    backButton.setTitle("Back to RN", for: .normal)
    backButton.titleLabel?.font = .boldSystemFont(ofSize: 18)
    backButton.setTitleColor(.white, for: .normal)
    backButton.backgroundColor = UIColor.systemBlue
    backButton.layer.cornerRadius = 8
    backButton.contentEdgeInsets = UIEdgeInsets(top: 14, left: 32, bottom: 14, right: 32)
    backButton.addTarget(self, action: #selector(backTapped), for: .touchUpInside)
    backButton.translatesAutoresizingMaskIntoConstraints = false

    let stack = UIStackView(arrangedSubviews: [titleLabel, counterLabel, apiLabel])
    stack.axis = .vertical
    stack.spacing = 16
    stack.translatesAutoresizingMaskIntoConstraints = false
    addSubview(stack)
    addSubview(backButton)
    NSLayoutConstraint.activate([
      stack.centerXAnchor.constraint(equalTo: centerXAnchor),
      stack.centerYAnchor.constraint(equalTo: centerYAnchor),
      stack.leadingAnchor.constraint(equalTo: leadingAnchor, constant: 12),
      stack.trailingAnchor.constraint(equalTo: trailingAnchor, constant: -12),

      backButton.centerXAnchor.constraint(equalTo: centerXAnchor),
      backButton.bottomAnchor.constraint(equalTo: safeAreaLayoutGuide.bottomAnchor, constant: -32),
    ])
  }
  @objc private func backTapped() {
    NotificationCenter.default.post(name: NSNotification.Name("SettingsNativeBack"), object: nil)
  }

  private func applyStoredState() {
    if let counters = StoreObserverModule.currentStateValue(for: "counters") {
      applyState(key: "counters", value: counters)
    }
    if let apiData = StoreObserverModule.currentStateValue(for: "apiData") {
      applyState(key: "apiData", value: apiData)
    }
  }

  private func applyState(key: String, value: String) {
    if key == "counters", let data = value.data(using: .utf8),
       let counters = try? JSONSerialization.jsonObject(with: data) as? [String: Any] {
      let count = counters["settings"] as? Int ?? 0
      counterLabel.text = "Settings Counter: \(count)"
    }
    if key == "apiData", let data = value.data(using: .utf8),
       let apiData = try? JSONSerialization.jsonObject(with: data) as? [String: Any] {
      for (queryKey, queryValue) in apiData {
        if queryKey.contains("getRandomFact"), let obj = queryValue as? [String: Any],
           let text = obj["text"] as? String {
          apiLabel.text = "💡 \(String(text.prefix(80)))..."
        }
      }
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
}
