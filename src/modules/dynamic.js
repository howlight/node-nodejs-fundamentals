const dynamic = async () => {
  const pluginName = process.argv[2];

  if (!pluginName) {
    console.log('Plugin not found');
    process.exit(1);
  }

  try {
    const module = await import(`./plugins/${pluginName}.js`);

    const result = module.run();
    console.log(result);
  } catch {
    console.log('Plugin not found');
    process.exit(1);
  }
};

await dynamic();
