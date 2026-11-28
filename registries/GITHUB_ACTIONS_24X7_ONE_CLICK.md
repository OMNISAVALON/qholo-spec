# 24/7 Cloud Registry Sentinel — One-Click GitHub Actions Activation

> **Хроно-Паспорт документа:** Создан: `2026-11-28` • **Репозиторий:** `https://github.com/OMNISAVALON/qholo-spec`  
> **Создатель (`C1`):** **Ігор Дєточевський • Игорь Деточевский • Ihor Dietochevskyi** (`OMNISAVALON • Prague, Czech Republic`)

Скрипт круглосуточной облачной проверки публичных реестров [`scripts/cloud_registry_sentinel.py`](../scripts/cloud_registry_sentinel.py) уже опубликован в репозитории `OMNISAVALON/qholo-spec` (`0` личных ключей почты — проверяет только `iana.org`, `zenodo.org` и `softwareheritage.org`).

Так как текущий Fine-Grained токен GitHub не имеет флага `Workflows: Read and write`, активировать файл `.github/workflows/registry_sentinel_24x7.yml` можно в **1 клик** прямо в браузере (или включив право `Workflows: Read and write` в настройках токена GitHub):

- **1-клик создание workflow в GitHub:**  
  [Открыть предзаполненный `registry_sentinel_24x7.yml` и нажать Commit changes](https://github.com/OMNISAVALON/qholo-spec/new/main?filename=.github%2Fworkflows%2Fregistry_sentinel_24x7.yml&value=name%3A%20OMNISAVALON%2024x7%20Registry%20Sentinel%0A%0Aon%3A%0A%20%20schedule%3A%0A%20%20%20%20-%20cron%3A%20%2215%20%2A%2F6%20%2A%20%2A%20%2A%22%0A%20%20workflow_dispatch%3A%0A%0Apermissions%3A%0A%20%20contents%3A%20read%0A%20%20issues%3A%20write%0A%0Ajobs%3A%0A%20%20registry-pulse%3A%0A%20%20%20%20name%3A%20Check%20IANA%2C%20CERN%20Zenodo%20DOI%2C%20and%20Software%20Heritage%0A%20%20%20%20runs-on%3A%20ubuntu-latest%0A%20%20%20%20steps%3A%0A%20%20%20%20%20%20-%20name%3A%20Checkout%20specification%20repository%0A%20%20%20%20%20%20%20%20uses%3A%20actions%2Fcheckout%40v4%0A%20%20%20%20%20%20-%20name%3A%20Run%20zero-credential%20public%20registry%20check%0A%20%20%20%20%20%20%20%20env%3A%0A%20%20%20%20%20%20%20%20%20%20GITHUB_TOKEN%3A%20%24%7B%7B%20secrets.GITHUB_TOKEN%20%7D%7D%0A%20%20%20%20%20%20%20%20run%3A%20python3%20scripts%2Fcloud_registry_sentinel.py%0A)
