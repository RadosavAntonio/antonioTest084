import UIKit

class HomeNativeView: UIView {
  private let titleLabel = UILabel()
  private let counterLabel = UILabel()
  private let apiLabel = UILabel()

  override init(frame: CGRect) {
    super.init(frame: frame)
    setupUI()
    NotificationCenter.default.addObserver(self, selector: #selector(onStateChange(_:)), name: NSNotification.Name("RNStateChange"), object: nil)
  }

  required init?(coder: NSCoder) { fatalError() }

  deinit { NotificationCenter.default.removeObserver(self) }

  private func setupUI() {
    backgroundColor = UIColor(red: 0.9, green: 0.95, blue: 1.0, alpha: 1.0)
    layer.cornerRadius = 12
    layer.borderWidth = 2
    layer.borderColor = UIColor.systemBlue.cgColor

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

    let stack = UIStackView(arrangedSubviews: [titleLabel, counterLabel, apiLabel])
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

  @objc private func onStateChange(_ notification: Notification) {
    guard let info = notification.userInfo,
          let key = info["key"] as? String,
          let value = info["value"] as? String else { return }
    DispatchQueue.main.async {
      if key == "counters", let data = value.data(using: .utf8),
         let counters = try? JSONSerialization.jsonObject(with: data) as? [String: Any] {
        let count = counters["home"] as? Int ?? 0
        self.counterLabel.text = "Home Counter: \(count)"
      }
      if key == "apiData", let data = value.data(using: .utf8),
         let apiData = try? JSONSerialization.jsonObject(with: data) as? [String: Any] {
        for (queryKey, queryValue) in apiData {
          if queryKey.contains("getCatFact"), let factObj = queryValue as? [String: Any],
             let fact = factObj["fact"] as? String {
            self.apiLabel.text = "🐱 \(String(fact.prefix(80)))..."
          }
        }
      }
    }
  }
}
